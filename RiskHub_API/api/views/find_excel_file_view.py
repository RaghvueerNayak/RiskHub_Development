import os
import re
import csv
import json
import openpyxl
from collections import defaultdict
from rest_framework.decorators import api_view
from rest_framework.response import Response
import xml.etree.ElementTree as ET
from openpyxl.utils import range_boundaries

#Function to findout datatype on the basis of data value
def infer_type(values):
 types = set(type(v) for v in values if v is not None)
 if not types:
                return "unknown"
 if len(types) == 1:
                t = types.pop()
                if issubclass(t, int):
                    return "integer"
                elif issubclass(t, float):
                    return "float"
                elif issubclass(t, bool):
                    return "boolean"
                elif issubclass(t, str):
                    return "string"
                elif "datetime" in str(t).lower():
                    return "datetime"
                else:
                    return "mixed"

def _handle_excel(file_path, params):
    wb = openpyxl.load_workbook(file_path, data_only=True)
    sheet = None
    sheet_name = params.get("excelSheetName")
    if sheet_name and sheet_name in wb.sheetnames:
        sheet = wb[sheet_name]
    else:
        sheet = wb.active

    use_specific_range = params.get("excelUseSpecificRange", False)
    specific_range_str = params.get("excelSpecificRange")
    named_range_str = params.get("excelNamedRange")
    
    data_iterator = None

    # Priority 1: Use specific cell range if provided
    if use_specific_range and specific_range_str:
        min_col, min_row, max_col, max_row = range_boundaries(specific_range_str)
        data_iterator = sheet.iter_rows(
            min_row=min_row, max_row=max_row, min_col=min_col, max_col=max_col, values_only=True
        )
    # Priority 2: Use named range if it exists
    elif named_range_str and named_range_str in wb.defined_names:
        dest_range = wb.defined_names[named_range_str].destinations
        if dest_range:
            dest_sheet_title, dest_range_str = next(dest_range)
            # Ensure we are using the correct sheet as defined by the named range
            sheet = wb[dest_sheet_title]
            min_col, min_row, max_col, max_row = range_boundaries(dest_range_str)
            data_iterator = sheet.iter_rows(
                min_row=min_row, max_row=max_row, min_col=min_col, max_col=max_col, values_only=True
            )
    
    # Priority 3: Read the entire sheet if no specific range is given but in this case-
    # it will give unstructured coulmns as multiple ranges are availble but we are not mentioning specific.
    # It is a last condition
    if data_iterator is None:
        data_iterator = sheet.iter_rows(values_only=True)

    # 3. Handle the header row within the chosen data range
    header_row_param = params.get("excelHeaderRow", True)
    
    try:
        # Read the first row from our determined iterator
        first_row_in_range = next(data_iterator)
    except StopIteration:
        # This handles cases where the specified range or the entire sheet is empty
        return {"columns": [], "column_types": {}, "data": [], "sheet": sheet.title}

    if header_row_param:
        # Use the first row as headers
        columns = [str(col) if col is not None else f"Unnamed_{i}" for i, col in enumerate(first_row_in_range)]
        # The rest of the iterator is our data
        all_data_rows = list(data_iterator)
    else:
        # Generate generic headers and treat the first row as data
        columns = [f"Column_{i+1}" for i in range(len(first_row_in_range))]
        all_data_rows = [first_row_in_range] + list(data_iterator)
    
    # 4. Process the data rows
    data = []
    column_samples = defaultdict(list)
    for row in all_data_rows:
        # Pad row with None if its length is less than columns length
        padded_row = list(row) + [None] * (len(columns) - len(row))
        row_dict = dict(zip(columns, padded_row))
        data.append(row_dict)
        for col, val in row_dict.items():
            if val is not None and col in column_samples:
                column_samples[col].append(val)
    
    column_types = {col: infer_type(samples) for col, samples in column_samples.items()}

    return {
        "columns": columns,
        "column_types": column_types,
        "data": data,
        "sheet": sheet.title,
    }

# --- HELPER FUNCTION FOR CSV ---
def _handle_csv(file_path, params):
    delimiter = params.get("csvDelimiter", ",")
    encoding = params.get("fileEncoding", "utf-8")
    
    data = []
    columns = []
    column_samples = defaultdict(list)

    with open(file_path, mode='r', encoding=encoding, newline='') as f:
        reader = csv.DictReader(f, delimiter=delimiter)
        columns = reader.fieldnames or []
        for row_dict in reader:
            data.append(row_dict)
            for col, val in row_dict.items():
                if val is not None:
                    column_samples[col].append(val)

    column_types = {col: infer_type(samples) for col, samples in column_samples.items()}
    
    return {
        "columns": columns,
        "column_types": column_types,
        "data": data,
    }

# --- HELPER FUNCTION FOR JSON ---
def _handle_json(file_path, params):
    encoding = params.get("fileEncoding", "utf-8")
    with open(file_path, mode='r', encoding=encoding) as f:
        json_data = json.load(f)

    if not isinstance(json_data, list) or not json_data:
        raise ValueError("JSON file must be a non-empty array of objects.")

    columns = list(json_data[0].keys())
    column_samples = defaultdict(list)
    for row_dict in json_data:
        for col, val in row_dict.items():
            if val is not None:
                column_samples[col].append(val)

    column_types = {col: infer_type(samples) for col, samples in column_samples.items()}

    return {
        "columns": columns,
        "column_types": column_types,
        "data": json_data,
    }
# --- HELPER FUNCTION FOR XML ---
def _handle_xml(file_path, params):
    """
    Parses a simple, record-oriented XML file.
    Assumes a structure like:
    <root>
        <record>
            <field1>value1</field1>
            <field2>value2</field2>
        </record>
        <record>
            ...
        </record>
    </root>
    """
    encoding = params.get("fileEncoding", "utf-8")
    tree = ET.parse(file_path)
    root = tree.getroot()

    data = []
    all_columns = set()
    column_samples = defaultdict(list)
    
    # Iterate through each direct child of the root
    for record_element in root:
        row_dict = {}
        for field in record_element:
            row_dict[field.tag] = field.text
            all_columns.add(field.tag)
            if field.text is not None:
                 column_samples[field.tag].append(field.text)
        data.append(row_dict)

    if not data:
        raise ValueError("XML file does not contain recognizable records.")

    columns = sorted(list(all_columns))
    column_types = {col: infer_type(samples) for col, samples in column_samples.items()}
    
    return {
        "columns": columns,
        "column_types": column_types,
        "data": data,
    }

@api_view(['POST'])
def LoadExcelColumns(request):
    print("Inside LoadExcelColumns") 
    params = request.data
    full_path = params.get("filePath")
    connector = params.get("connector", "")

    if not full_path:
        return Response({"error": "filePath is required"}, status=400)

    # Need to check path wheather it is safe or accessible.
    if not os.path.exists(full_path):
        return Response({"error": f"File '{full_path}' not found."}, status=404)

    try:
        # Dispatch to the correct handler based on connector type
        if "Excel" in connector:
            result = _handle_excel(full_path, params)
        elif "CSV" in connector or "TXT" in connector:
            result = _handle_csv(full_path, params)
        elif "JSON" in connector:
            result = _handle_json(full_path, params)
        elif "XML" in connector:
            result = _handle_xml(full_path, params)
        else:
            return Response({"error": f"Unsupported connector type: {connector}"}, status=400)
        
        return Response(result)

    except Exception as e:
        return Response({"error": str(e)}, status=500)

