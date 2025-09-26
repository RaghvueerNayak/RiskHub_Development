
import pandas as pd
import json
from django.core.exceptions import ValidationError
import numpy as np
import openpyxl
from openpyxl.utils import range_boundaries
import logging
from openpyxl import load_workbook
from .advanced_filter_utils import evaluate_expression
from .read_columns import extract_columns_and_types

logger = logging.getLogger("excel_reader")


def read_file(file_obj, file_type_extension=None, filters=None, **options):
    """
    Reads Excel, CSV, or JSON file and returns DataFrame.
    Options:
      Excel: sheet_name, named_range, header, skip_blank_rows
      CSV: delimiter, quoting
    """
    try:
        file_type_extension = file_type_extension or file_obj.name.lower().split(
            '.')[-1]

        if file_type_extension in ['xls', 'xlsx']:
            excel_opts = {k: options.get(k) for k in [
                'sheet_name', 'named_range', 'header', 'skip_blank_rows']}
            return _read_excel(file_obj, filters, **excel_opts)

        elif file_type_extension in ['csv', 'txt']:
            csv_opts = {k: options.get(k) for k in ['delimiter', 'quoting']}
            return _read_csv(file_obj, filters, **csv_opts)

        elif file_type_extension == 'json':
            return _read_json(file_obj)

        else:
            raise ValidationError(
                f"Unsupported file type: {file_type_extension}")

    except Exception as e:
        raise ValidationError(f"Failed to read file: {str(e)}")


def _read_excel(file_obj, filters=None, sheet_name=None, named_range=None, header=True, skip_blank_rows=True):
    """
    Reads Excel file using:
    1. Named range (Name Manager)
    2. Excel table
    3. Sheet fallback

    Supports advanced filters using expression DSL
    """
    file_obj.seek(0)
    try:
        wb = load_workbook(file_obj, data_only=True)
    except Exception as e:
        raise ValidationError(f"Failed to load Excel workbook: {str(e)}")

    # 1. Try named range
    if named_range:
        df = _read_from_named_range(wb, named_range, header, skip_blank_rows)
        if df is not None:
            return _apply_query_expression(df, filters)

        df = _read_from_excel_table(wb, named_range, header, skip_blank_rows)
        if df is not None:
            return _apply_query_expression(df, filters)

        raise ValidationError(
            f"Named range or table '{named_range}' not found or invalid.")

    # 2. Fallback to reading sheet
    df = _read_from_sheet(file_obj, sheet_name, header, skip_blank_rows)
    return _apply_query_expression(df, filters)


# --------------------------
# Reusable Helpers
# --------------------------

def _clean_dataframe(df, header, skip_blank_rows):
    """Applies null filling and blank row removal."""
    df.columns = [col.strip().lower() for col in df.columns]
    df = df.fillna("")
    if skip_blank_rows:
        df = df.loc[~(df == "").all(axis=1)]
    return df


def _read_from_named_range(wb, named_range, header, skip_blank_rows):
    try:
        defined = wb.defined_names.get(named_range)
        if defined:
            destinations = list(defined.destinations)
            if not destinations:
                return None

            sheet_name, cell_range = destinations[0]
            ws = wb[sheet_name]
            min_col, min_row, max_col, max_row = range_boundaries(cell_range)

            data = [
                [cell.value for cell in row]
                for row in ws.iter_rows(min_row=min_row, max_row=max_row,
                                        min_col=min_col, max_col=max_col)
            ]
            if not data:
                return None

            df = (
                pd.DataFrame(data[1:], columns=data[0]) if header
                else pd.DataFrame(data, columns=[f"Column {i+1}" for i in range(len(data[0]))])
            )
            return _clean_dataframe(df, header, skip_blank_rows)

    except Exception as e:
        logger.warning(f"Named range '{named_range}' read failed: {e}")
        return None


def _read_from_excel_table(wb, table_name, header, skip_blank_rows):
    try:
        for sheet in wb.worksheets:
            for table in sheet._tables.values():
                if table.name == table_name:
                    ref = table.ref  # e.g. "A1:D20"
                    min_col, min_row, max_col, max_row = range_boundaries(ref)

                    data = [
                        [cell.value for cell in row]
                        for row in sheet.iter_rows(min_row=min_row, max_row=max_row,
                                                   min_col=min_col, max_col=max_col)
                    ]
                    if not data:
                        return None

                    df = (
                        pd.DataFrame(data[1:], columns=data[0]) if header
                        else pd.DataFrame(data, columns=[f"Column {i+1}" for i in range(len(data[0]))])
                    )
                    return _clean_dataframe(df, header, skip_blank_rows)
    except Exception as e:
        logger.warning(f"Excel table '{table_name}' read failed: {e}")
        return None


def _read_from_sheet(file_obj, sheet_name=None, header=True, skip_blank_rows=True):
    try:
        file_obj.seek(0)
        xl = pd.ExcelFile(file_obj, engine='openpyxl')
        active_sheet = sheet_name or xl.sheet_names[0]
        df = xl.parse(active_sheet, header=0 if header else None)

        if not header:
            df.columns = [f"Column {i+1}" for i in range(df.shape[1])]

        return _clean_dataframe(df, header, skip_blank_rows)
    except Exception as e:
        raise ValidationError(f"Failed to read Excel sheet: {str(e)}")


def _read_csv(file_obj, filters, delimiter=',', quoting=0, header=True):
    header_row = 0 if header else None
    df = pd.read_csv(file_obj, delimiter=delimiter,
                     quoting=quoting, header=header_row)

    if not header:
        df.columns = [f"Column {i+1}" for i in range(df.shape[1])]

    df = _clean_dataframe(df, header, True)
    return _apply_query_expression(df, filters)


def _read_json(file_obj, encoding="utf-8", max_level=None, record_path=None, sep="."):
    """
    Reads and flattens a JSON file with nested structure support.

    Params:
        - encoding: file encoding, e.g., 'utf-8', 'utf-16'
        - max_level: how deep to flatten nested JSON (None = full)
        - record_path: to handle JSON with nested arrays of records (advanced)
        - sep: field separator for nested keys, default '.'

    Returns:
        - Flattened DataFrame
    """

    try:
        # Read file content with encoding
        raw_bytes = file_obj.read()
        decoded = raw_bytes.decode(encoding)
        data = json.loads(decoded)

        # Wrap single dicts
        if isinstance(data, dict):
            data = [data]

        # Flatten using json_normalize
        df = pd.json_normalize(
            data,
            sep=sep,
            max_level=max_level,
            record_path=record_path  # Optional: for nested arrays
        )

        df = df.fillna("")
        return df

    except UnicodeDecodeError as e:
        raise ValueError(f"Encoding error: {str(e)}")
    except json.JSONDecodeError as e:
        raise ValueError(f"Invalid JSON format: {str(e)}")
    except Exception as e:
        raise ValueError(f"JSON read failed: {str(e)}")


def _apply_filter_expression(df, filters):
    """
    Applies filter expression to DataFrame only if it's valid and non-empty.
    """
    if not filters:
        return df

    expr = filters.get("filters")
    if not expr:
        return df

    # Skip filters if they are empty "and": [] or "or": []
    if (
        ("and" in expr and not expr["and"]) or
        ("or" in expr and not expr["or"])
    ):
        return df

    try:
        df.columns = df.columns.str.lower()  # Normalize column names
        return evaluate_expression(df, expr)
    except Exception as e:
        raise ValidationError(f"Failed to apply filters: {str(e)}")


def _apply_query_expression(df, filters):
    """
    Applies query expression to DataFrame only if it's valid and non-empty.
    """
    if not filters:
        return df

    try:
        return df.query(filters)
    except Exception as e:
        raise ValidationError(f"Failed to apply filters: {str(e)}")
