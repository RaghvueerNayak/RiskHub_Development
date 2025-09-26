import pandas as pd


def extract_columns_and_types(df):
    def normalize_dtype(series):
        # Gets the data type of the column (e.g., int64, float64, object)
        dtype = series.dtype
        nullable = series.isnull().any()  # Checks if the column contains any null values

        if pd.api.types.is_bool_dtype(dtype):
            base = "boolean"

        elif pd.api.types.is_integer_dtype(dtype):
            base = "integer"

        elif pd.api.types.is_float_dtype(dtype):
            base = "number"

        elif pd.api.types.is_numeric_dtype(dtype):
            base = "number"

        elif pd.api.types.is_datetime64_any_dtype(dtype):
            base = "datetime"

        elif pd.api.types.is_string_dtype(dtype):
            base = "string"

        else:
            base = "object"

        return base, nullable

    columns = []

    for col in df.columns:
        series = df[col]
        base_type, nullable = normalize_dtype(series)

        size = None

        if base_type in ["float", "number"]:
            try:
                non_null = series.dropna()

                def get_precision_and_scale(x):
                    parts = str(x).split(".")
                    precision = len(parts[0].replace(
                        "-", "")) + (len(parts[1]) if len(parts) > 1 else 0)
                    scale = len(parts[1]) if len(parts) > 1 else 0
                    return precision, scale

                # function to every non-null value.
                precision_scale = non_null.map(get_precision_and_scale)
                # Determine maximum precision and scale from the column
                max_precision = max(p for p, _ in precision_scale)
                max_scale = max(s for _, s in precision_scale)

                size = float(f"{max_precision}.{max_scale}")

            except Exception:
                size = None

        elif base_type in ["string", "object"]:
            try:
                size = int(series.astype(str).map(len).max())
            except Exception:
                size = None

        column_info = {
            "columnname": str(col).strip(),
            "displayname": str(col).strip(),
            "coldatatype": base_type,
            "isnullablecol": nullable
        }

        if size is not None:
            column_info["colsize"] = size

        columns.append(column_info)

    return columns
