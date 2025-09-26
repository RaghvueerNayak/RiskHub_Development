import pandas as pd

# Operator-to-function mapping
OPERATOR_MAP = {
    "equals": lambda s, v: s.astype(str).str.lower() == str(v).lower(),
    "!=": lambda s, v: s.astype(str).str.lower() != str(v).lower(),
    "contains": lambda s, v: s.astype(str).str.contains(str(v), na=False),
    "startswith": lambda s, v: s.astype(str).str.startswith(str(v), na=False),
    "endswith": lambda s, v: s.astype(str).str.endswith(str(v), na=False),
    ">": lambda s, v: s > v,
    ">=": lambda s, v: s >= v,
    "<": lambda s, v: s < v,
    "<=": lambda s, v: s <= v,
    "in": lambda s, v: s.astype(str).str.lower().isin([str(val).lower() for val in v]),
}


def evaluate_expression(df, expr):
    """
    Recursively evaluate the filter expression and return a boolean mask.
    """
    if "and" in expr:
        conditions = [evaluate_expression(df, sub_expr)
                      for sub_expr in expr["and"]]
        return combine_conditions(conditions, method="and")

    elif "or" in expr:
        conditions = [evaluate_expression(df, sub_expr)
                      for sub_expr in expr["or"]]
        return combine_conditions(conditions, method="or")

    else:
        mask = pd.Series([True] * len(df), index=df.index)
        for column, ops in expr.items():
            col = column.lower()
            df.columns = df.columns.str.lower()  # Normalize column names to lower case

            if col not in df.columns:
                continue  # Skip unknown columns instead of raising

            series = df[col]

            # Optional datetime conversion
            try:
                series = pd.to_datetime(series, errors='ignore')
            except Exception:
                pass

            for op, val in ops.items():
                func = OPERATOR_MAP.get(op.lower())
                if not func:
                    raise ValueError(f"Unsupported operator '{op}' in filter.")

                if pd.api.types.is_datetime64_any_dtype(series):
                    if isinstance(val, list):
                        val = [pd.to_datetime(v, errors='coerce') for v in val]
                    else:
                        val = pd.to_datetime(val, errors='coerce')

                mask &= func(series, val)

        return mask


def combine_conditions(condition_list, method="and"):
    """
    Combine multiple boolean masks with logical 'and' or 'or'.
    """
    if not condition_list:
        return pd.Series([True] * 0)

    result = condition_list[0]
    for cond in condition_list[1:]:
        if method == "and":
            result &= cond
        elif method == "or":
            result |= cond
    return result


def apply_filter(df, filters):
    """
    Apply filter expression to the DataFrame and return the filtered result.
    """
    if not filters or not filters.get("filters"):
        return df
    mask = evaluate_expression(df, filters["filters"])
    return df[mask]
