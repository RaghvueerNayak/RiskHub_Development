import datetime
from decimal import Decimal, InvalidOperation
from ..models import SourceConfigurationModel, ColumnsConfigurationModel, StorageConfigurationModel
from .file_processing_mixin import FileProcessingMixin
from .column_filters import get_node_filters, get_node_filters_query
from django.db import connection, transaction
import pandas as pd
from .data_validate import validate_rows_against_config
from .update_addon_column import update_add_on_columns
from .data_frame_group import DataFrameGrouper
from .api_reader import APIConnector
from .json_path import extract_by_path


class DataIngestor(FileProcessingMixin):
    def ingest(self, source_id):
        try:
            source = SourceConfigurationModel.objects.select_related('sourcedetails')\
                .prefetch_related('configurationdetails').get(id=source_id)
        except SourceConfigurationModel.DoesNotExist:
            raise ValueError(
                f"SourceConfiguration with ID {source_id} does not exist")

        source_type = source.sourcedetails.name.lower()
        config_map = {
            c.configurationname: c.configurationvalue for c in source.configurationdetails.all()}
        column_config = ColumnsConfigurationModel.objects.filter(
            columns=source)
        table_configs = StorageConfigurationModel.objects.filter(
            tableconfiguratons=source)

        filters = get_node_filters_query(source_id)

        if not column_config:
            raise ValueError("No valid columns configuration found")

        table_config = table_configs.filter(nodename__iexact='root').first()

        df = self.read_data_from_source(
            source_type=source_type, filters=filters, config_map=config_map)

        if df is None:
            raise ValueError("Invalid Source type")

        visiblecolumns = column_config.filter(isvisible=True)
        grouper = DataFrameGrouper(columns_config=visiblecolumns, dataframe=df)
        result_df = grouper.group_and_aggregate()

        addoncolumns = visiblecolumns.filter(isaddoncolumn=True)
        if addoncolumns:
            df = update_add_on_columns(result_df, addoncolumns)

        valid_rows, invalid_rows = validate_and_cast_rows(
            result_df, visiblecolumns)

        if invalid_rows:
            return {
                "inserted": 0,
                "skipped": len(invalid_rows),
                "errors": invalid_rows
            }

        valid_rows, invalid_rows = validate_rows_against_config(
            valid_rows, visiblecolumns)

        if invalid_rows:
            return {
                "inserted": 0,
                "skipped": len(invalid_rows),
                "errors": invalid_rows
            }
        insert_result = self.insert_valid_rows_to_db(
            valid_rows, table_config, visiblecolumns)

        return {
            "validation": {
                "success_count": len(valid_rows),
                "fail_count": len(invalid_rows),
                "errors": invalid_rows
            },
            "insertion": insert_result
        }

    def read_data_from_source(self, source_type, filters, config_map):
        if source_type in {"excel", "csv"}:
            trusted_dir, _ = self.setup_directories()
            raw_path = config_map.get("path")
            if not raw_path:
                raise ValueError("Missing Path in configuration.")

            temp_path, _, _ = self.copy_file_to_trusted_location(
                raw_path, trusted_dir)
            read_options = {
                "file_type_extension": "xlsx" if source_type == "excel" else "csv",
                "sheet_name": config_map.get("sheet_name"),
                "named_range": config_map.get("named_range"),
                "header": config_map.get("header", "true").lower() == "true",
                "skip_blank_rows": config_map.get("skip_blank_rows", "true").lower() == "true",
                "delimiter": config_map.get("delimiter", ","),
                "quoting": int(config_map.get("quoting", 0))
            }
            df = self.read_file_from_temp(temp_path, filters, read_options)
            return df

        elif source_type == "rest":
            # Extract API config with support for UI-saved keys
            def _parse_json_field(val, default):
                if isinstance(val, dict):
                    return val
                if isinstance(val, str) and val.strip():
                    try:
                        return pd.io.json.loads(val)
                    except Exception:
                        try:
                            import json
                            return json.loads(val)
                        except Exception:
                            return default
                return default

            base_url = config_map.get("apiBaseUrl")
            endpoint = config_map.get("apiEndpoint")
            auth_type = (config_map.get("apiAuthType") or "none").lower()
            token = config_map.get("apiKeyOrToken")
            api_key_name = config_map.get("apiKeyHeaderName")
            api_key_in = config_map.get("apiKeyIn") 
            cert_files = config_map.get("cert_files", None)
            method = (config_map.get("method") or "GET").upper()
            headers = _parse_json_field(config_map.get("apiCustomHeaders"), {})
            params = _parse_json_field(config_map.get("apiQueryParams"), {})
            body = _parse_json_field(config_map.get("body"), None)
            try:
                timeout = int(config_map.get("apiRequestTimeout") or 30)
            except Exception:
                timeout = 30

            if not base_url or not endpoint:
                raise ValueError("Missing base_url or endpoint in API configuration.")

            # Build auth_details compatible with APIConnector
            auth_details = {
                "username": config_map.get("username"),
                "password": config_map.get("password"),
                "token": token,
                "api_key_name": api_key_name,
                "api_key_in": api_key_in,
            }

            connector = APIConnector(
                base_url=base_url,
                auth_type=auth_type,
                auth_details=auth_details,
                cert_files=cert_files,
            )

            # Fetch data
            raw_response = connector.fetch_rest_data(
                endpoint=endpoint,
                method=method,
                params=params,
                data=body,
                headers=headers,
                timeout=timeout,
            )

            # Extract by optional data_key (supports dot path and indexes)
            data_key = config_map.get("data_key") or config_map.get("apiResponsePath")
            extracted = extract_by_path(raw_response, data_key)

            # Normalize response
            normalized = extracted
            if isinstance(normalized, dict):
                # Auto-detect common array containers if data_key wasn't set
                for key in ["data", "items", "results", "records"]:
                    if isinstance(normalized.get(key), list):
                        normalized = normalized.get(key)
                        break
                else:
                    normalized = [normalized]

            df = pd.json_normalize(normalized, sep=".")
            df = df.where(pd.notnull(df), None)

            return df

        return None

    def insert_valid_rows_to_db(self, valid_rows, table_config, columns_config, schema="usercustom"):
        if not valid_rows:
            return {"inserted": 0, "skipped": 0, "error": "No valid rows to insert."}

        db_columns = [col.columnname for col in columns_config]
        placeholders = ', '.join(['%s'] * len(db_columns))
        quoted_columns = ', '.join(f'"{col}"' for col in db_columns)

        insert_sql = f'INSERT INTO {schema}."{table_config.tablename}" ({quoted_columns}) VALUES ({placeholders})'

        try:
            with transaction.atomic():  # Ensures rollback on failure
                with connection.cursor() as cursor:
                    data_to_insert = [
                        [row.get(col) for col in db_columns] for row in valid_rows
                    ]
                    cursor.executemany(insert_sql, data_to_insert)

            return {"inserted": len(valid_rows), "skipped": 0}

        except Exception as e:
            return {
                "inserted": 0,
                "skipped": len(valid_rows),
                "error": f"Insertion failed and was rolled back: {str(e)}"
            }


def validate_and_cast_rows(df, column_config):
    valid_rows = []
    invalid_rows = []

    for _, row in df.iterrows():
        errors = {}
        validated_row = {}

        for col in column_config:
            col_name = col.columnname.strip().lower()
            raw_value = row.get(col_name)
            dtype = col.coldatatype.lower()
            size = str(col.colsize) if col.colsize else None

            try:
                # Clean and normalize
                if isinstance(raw_value, str):
                    raw_value = raw_value.replace(",", "").strip()

                if raw_value in [None, "", "null"]:
                    validated_row[col_name] = None
                    continue

                # Integer
                if dtype in ["int", "integer", "biginteger"]:
                    validated_row[col_name] = int(
                        float(raw_value))  # handles "5.0"

                # Float
                elif dtype in ["float", "double", "real"]:
                    validated_row[col_name] = float(raw_value)

                # Decimal/Numeric with precision.scale
                elif dtype in ["decimal", "number"] and size:
                    try:
                        precision, scale = map(int, size.split("."))
                    except Exception:
                        raise ValueError(
                            f"Invalid size format: expected 'precision.scale', got '{size}'")

                    try:
                        value = Decimal(str(raw_value))
                    except InvalidOperation:
                        raise ValueError(f"Invalid decimal value: {raw_value}")

                    str_value = format(value, 'f')
                    int_part, _, dec_part = str_value.partition(".")
                    total_digits = len(
                        int_part.replace("-", "")) + len(dec_part)
                    if total_digits > precision or len(dec_part) > scale:
                        raise ValueError(
                            f"Value exceeds precision={precision} and scale={scale}"
                        )

                    validated_row[col_name] = value

                # Boolean
                elif dtype == "boolean":
                    if str(raw_value).lower() in ["true", "1", "yes"]:
                        validated_row[col_name] = True
                    elif str(raw_value).lower() in ["false", "0", "no"]:
                        validated_row[col_name] = False
                    else:
                        raise ValueError("Invalid boolean value")

                # Datetime
                elif dtype in ["date", "datetime", "timestamp"]:
                    validated_row[col_name] = pd.to_datetime(
                        raw_value, errors='raise')

                # Default to string
                else:
                    validated_row[col_name] = str(raw_value)

            except Exception as e:
                errors[col_name] = str(e)

        if errors:
            row_dict = row.to_dict()
            row_dict["__errors__"] = errors
            invalid_rows.append(row_dict)
        else:
            valid_rows.append(validated_row)

    return valid_rows, invalid_rows
