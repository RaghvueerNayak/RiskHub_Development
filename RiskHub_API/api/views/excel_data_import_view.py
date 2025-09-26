import pandas as pd
import json
from django.apps import apps
from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from openpyxl import load_workbook
from openpyxl.utils import range_boundaries
from ..models import DataSource
from openpyxl.utils.cell import range_boundaries


class ExcelDataImportViewSet(viewsets.ViewSet):
    parser_classes = [MultiPartParser, FormParser]

    def create(self, request, *args, **kwargs):
        file = request.FILES.get('file')
        data_source_id = request.POST.get("dataSourceId")
        selected_field = request.data.get("selectedField")
        import_value = request.data.get("importValue")
        data_source_name = request.data.get('dataSourceName')

        print(f"Received File: {file}")
        print(f"Data Source Name: {data_source_name}")
        print(f"data_source_id: {data_source_id}")
        print(f"selected_field: {selected_field}")
        print(f"import_value: {import_value}")

        # Param check
        if not all([file, selected_field, import_value, data_source_name]):
            return Response({"error": "Missing required parameters"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            datasource = DataSource.objects.get(datasource_name=data_source_name)
            model_name = datasource.model_name
            columns_json = json.loads(datasource.columns)
            if isinstance(columns_json, list) and "columns" in columns_json[0]:
                columns = columns_json[0]["columns"]
                print(f"columns: {columns}")
            else:
                return Response({"error": "Invalid columns format in DataSource"}, status=status.HTTP_400_BAD_REQUEST)
            column_mapping = {col["display_name"]: col["columnname"] for col in columns}
            required_columns = set(column_mapping.keys())
        except DataSource.DoesNotExist:
            return Response({"error": "DataSource not found"}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

        wb = load_workbook(file, data_only=True)
        df = None

        # Sheet
        if selected_field == "sheet":

            # Normalize the sheet name by stripping spaces and handling case
            normalized_sheet_name = import_value.strip().replace("'", "").lower()

            # Match sheets case-insensitively and ignore leading/trailing spaces
            matching_sheets = [s for s in wb.sheetnames if s.strip().lower() == normalized_sheet_name]

            if not matching_sheets:
                return Response({"error": f"Sheet: '{import_value}' not found"}, status=status.HTTP_400_BAD_REQUEST)

            # Now use the first matched sheet (it could be the sheet with spaces or similar name)
            sheet = wb[matching_sheets[0]]

            # Get the defined ranges and tables from the sheet
            named_ranges = sheet.defined_names
            tables = sheet._tables


            print(f"tables length: {len(tables)}")
            print(f"named ranges length: {len(named_ranges)}")

            # Check if multiple tables or named ranges exist
            if len(named_ranges) > 1 or len(tables) > 1:
                return Response({"error": "Multiple tables or named ranges found in sheet"},
                                status=status.HTTP_400_BAD_REQUEST)

            # Create DataFrame from sheet values
            df = pd.DataFrame(sheet.values)

            print(f"df , {df}")


            # Check if the DataFrame is empty
            if df.empty:
                return Response({"error": "The selected sheet is empty."}, status=status.HTTP_400_BAD_REQUEST)

            # Check if the sheet only contains headers (i.e., no meaningful data below headers)
            if df.iloc[1:].isnull().all().all():  # Check if all rows after the first are empty or null
                return Response({"error": "The sheet contains only headers, no data."},
                                status=status.HTTP_400_BAD_REQUEST)

            # Check if the sheet contains disconnected data (empty rows/columns within the range)
            # For example, if any row has more than a certain threshold of NaN values, treat it as disconnected
            threshold = 0.5  # Threshold for determining disconnected rows/columns, adjust as needed
            max_empty_cells_per_row = int(df.shape[1] * threshold)  # Calculate max empty cells allowed per row
            # Detect rows that are considered disconnected (mostly empty)
            disconnected_rows = df.isnull().sum(axis=1) > max_empty_cells_per_row
            if disconnected_rows.any():  # If any row has more than the allowed number of empty cells
                return Response(
                    {"error": "The sheet contains disconnected data (empty rows/columns within the range)."},
                    status=status.HTTP_400_BAD_REQUEST)

            # Now proceed with accessing columns safely
            excel_columns = df.iloc[0].dropna().tolist()  # Drop NaN values to avoid issues
            print(f"excel_columns: {excel_columns}")

        elif selected_field == "range":
            # Check the named range is present
            if import_value not in wb.defined_names:
                return Response({"error": f"Named range '{import_value}' not found"},
                                status=status.HTTP_400_BAD_REQUEST)

            ref = wb.defined_names[import_value].attr_text
            sheet_name, cell_range = ref.split("!")

            # Normalize the extracted sheet name
            sheet_name = sheet_name.strip().replace("'", "")  # Remove extra spaces and quotes
            print(f"Extracted Sheet Name: {sheet_name}")
            print(f"Available Sheets: {wb.sheetnames}")

            # Ensure we are matching the correct sheet (case-insensitive search)
            matching_sheets = [s for s in wb.sheetnames if s.lower() == sheet_name.lower()]

            if not matching_sheets:
                return Response({"error": f"Worksheet '{sheet_name}' does not exist in the uploaded file."}, status=400)

            sheet = wb[matching_sheets[0]]  # Use the correctly matched sheet
            print(f"sheeeeeeeeeeetttt: {sheet}")
            min_col, min_row, max_col, max_row = range_boundaries(cell_range)
            data = [[sheet.cell(row, col).value for col in range(min_col, max_col + 1)]
                    for row in range(min_row, max_row + 1)]

            # Convert to DataFrame
            df = pd.DataFrame(data)

            if df.isnull().all().all():  # All values are NaN (empty)
                return Response({"error": "The selected range is completely empty."},
                                status=status.HTTP_400_BAD_REQUEST)
            # Check if the sheet only contains headers (i.e., no meaningful data below headers)
            if df.iloc[1:].isnull().all().all():  # Check if all rows after the first are empty or null
                return Response({"error": "The range contains only headers, no data."},
                                status=status.HTTP_400_BAD_REQUEST)

            # Check if the sheet contains disconnected data (empty rows/columns within the range)
            # For example, if any row has more than a certain threshold of NaN values, treat it as disconnected
            threshold = 0.5  # Threshold for determining disconnected rows/columns, adjust as needed
            max_empty_cells_per_row = int(df.shape[1] * threshold)  # Calculate max empty cells allowed per row
            # Detect rows that are considered disconnected (mostly empty)
            disconnected_rows = df.isnull().sum(axis=1) > max_empty_cells_per_row

            if disconnected_rows.any():  # If any row has more than the allowed number of empty cells
                return Response(
                    {"error": "The range contains disconnected data (empty rows/columns within the range)."},
                    status=status.HTTP_400_BAD_REQUEST)

            # Now proceed with accessing columns safely
            excel_columns = df.iloc[0].dropna().tolist()  # Drop NaN values to avoid issues
            print(f"excel_columns: {excel_columns}")

        elif selected_field == "table":
            matching_tables = [
                (sheet, table) for sheet in wb.worksheets
                for table in sheet._tables.values() if table.name == import_value
            ]

            print(f"matching tables,{matching_tables}")
            if not matching_tables:
                return Response({"error": f"Table '{import_value}' not found"}, status=status.HTTP_400_BAD_REQUEST)

            sheet, table = matching_tables[0]
            ref = table.ref
            min_col, min_row, max_col, max_row = range_boundaries(ref)

            data = [[sheet.cell(row, col).value for col in range(min_col, max_col + 1)]
                    for row in range(min_row, max_row + 1)]

            df = pd.DataFrame(data)

            if df.isnull().all().all():  # All values are NaN (empty)
                return Response({"error": "The selected range is completely empty."},
                                status=status.HTTP_400_BAD_REQUEST)
                # Check if the sheet only contains headers (i.e., no meaningful data below headers)
            if df.iloc[1:].isnull().all().all():  # Check if all rows after the first are empty or null
                return Response({"error": "The range contains only headers, no data."},
                                status=status.HTTP_400_BAD_REQUEST)

            # Check if the sheet contains disconnected data (empty rows/columns within the range)
            # For example, if any row has more than a certain threshold of NaN values, treat it as disconnected
            threshold = 0.5  # Threshold for determining disconnected rows/columns, adjust as needed
            max_empty_cells_per_row = int(df.shape[1] * threshold)  # Calculate max empty cells allowed per row

            # Detect rows that are considered disconnected (mostly empty)
            disconnected_rows = df.isnull().sum(axis=1) > max_empty_cells_per_row
            if disconnected_rows.any():  # If any row has more than the allowed number of empty cells
                return Response(
                    {"error": "The range contains disconnected data (empty rows/columns within the range)."},
                    status=status.HTTP_400_BAD_REQUEST)

        else:
                return Response({"error": "Invalid selected_field"}, status=status.HTTP_400_BAD_REQUEST)


        excel_columns = df.iloc[0].dropna().tolist()  # Drop NaN values to avoid issues
        print(f"excel columns {excel_columns}")
        # Find missing columns
        missing_columns = [col for col in column_mapping if col not in excel_columns]
        if missing_columns:
            return Response({"error": f"Missing required columns: {', '.join(missing_columns)}"},
                            status=status.HTTP_400_BAD_REQUEST)
        # Rename the columns after validation
        df.columns = [column_mapping[col] for col in excel_columns]
        df = df[1:]  # Remove the header row

        # Insert data
        ModelClass = apps.get_model(app_label="api", model_name=model_name)
        records = [ModelClass(**row) for _, row in df.iterrows()]
        ModelClass.objects.bulk_create(records)
        return Response({"message": "Data imported successfully"}, status=status.HTTP_201_CREATED)


        # -----------------------------data type validation--------------------
        # excel_columns = df.iloc[0].dropna().tolist()  # Drop NaN values to avoid issues
        #
        # print(f"excel columns {excel_columns}")
        #
        # # Find missing columns
        # missing_columns = [col for col in column_mapping if col not in excel_columns]
        #
        # if missing_columns:
        #     return Response({"error": f"Missing required columns: {', '.join(missing_columns)}"},
        #                     status=status.HTTP_400_BAD_REQUEST)
        #
        # # Rename the columns after validation
        # df.columns = [column_mapping[col] for col in excel_columns]
        # df = df[1:]  # Remove the header row
        #
        # # Validate Data Types
        # expected_types = {col["columnname"]: col["data_type"] for col in columns}
        #
        # pandas_to_python_types = {
        #     'int64': int,
        #     'float64': float,
        #     'object': str,
        #     'bool': bool,
        #     'datetime64[ns]': 'datetime',
        # }
        #
        # type_mismatches = []
        # for col in df.columns:
        #     expected_type = expected_types.get(col)
        #     actual_type = pandas_to_python_types.get(str(df[col].dtype))
        #     print(f"actual_type,{actual_type}")
        #
        #     if expected_type and actual_type and expected_type.lower() != str(actual_type).lower():
        #         type_mismatches.append(f"{col} (expected: {expected_type}, found: {actual_type})")
        #
        # if type_mismatches:
        #     return Response(
        #         {"error": f"Data type mismatch for columns: {', '.join(type_mismatches)}"},
        #         status=status.HTTP_400_BAD_REQUEST
        #     )
        #
        # # Insert data
        # ModelClass = apps.get_model(app_label="api", model_name=model_name)
        # records = [ModelClass(**row) for _, row in df.iterrows()]
        # ModelClass.objects.bulk_create(records)
        #
        # return Response({"message": "Data imported successfully"}, status=status.HTTP_201_CREATED);
