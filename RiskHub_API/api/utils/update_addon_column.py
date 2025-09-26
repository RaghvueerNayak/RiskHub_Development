import pandas as pd
import numpy as np
import re
import keyword


def apply_multiple_expressions(df: pd.DataFrame, expressions: list[str]) -> pd.DataFrame:
    """
    Applies multiple update expressions to a DataFrame.

    Enhancements:
    - Supports a limited set of safe functions such as to_datetime(), to_numeric(), to_timedelta().
    - Allows referencing columns either directly as identifiers (e.g., colA) or via C["col name"].

    Examples:
    - "A = B + 1"
    - "trade_date = to_datetime(date)"
    - "year = to_datetime(C['date']).dt.year"

    Args:
        df: The input DataFrame.
        expressions: A list of assignment expressions, e.g., ["A = B + 1", "C = A * 2"].

    Returns:
        The updated DataFrame with all expressions applied.
    """
    if not expressions:
        return df

    # Prepare a safe locals environment exposing columns and vetted helpers
    safe_locals = {
        # Namespaces
        "pd": pd,
        "np": np,
        # Direct access to the DataFrame so users can write C["col"]
        "C": df,
        # Whitelisted helper functions
        "to_datetime": pd.to_datetime,
        "to_numeric": pd.to_numeric,
        "to_timedelta": pd.to_timedelta,
        # Common Python builtins that are safe in expressions
        "abs": abs,
        "round": round,
        "min": min,
        "max": max,
    }

    # Map identifier-safe column names directly for convenient access
    for col in df.columns:
        if isinstance(col, str) and col.isidentifier():
            # Expose the Series as a variable with the same name
            safe_locals[col] = df[col]

    def replace_columns_in_expression(rhs: str) -> str:
        """Replace occurrences of DataFrame column names in the RHS with C["col"].
        Skips names that are obviously functions, modules, or pre-populated locals.
        """
        reserved = set(safe_locals.keys()) | {"C"} | set(keyword.kwlist)
        new_rhs = rhs
        for col in df.columns:
            if not isinstance(col, str) or col == "":
                continue
            # Avoid replacing known functions/locals
            if col in reserved:
                continue
            # Case-insensitive replacement so 'date' matches 'Date' column, etc.
            pattern = re.compile(rf"(?<!\w){re.escape(col)}(?!\w)", re.IGNORECASE)
            replacement = f"C[{col!r}]"
            new_rhs = pattern.sub(replacement, new_rhs)
        return new_rhs

    for expr in expressions:
        if not isinstance(expr, str) or "=" not in expr:
            raise ValueError(f"Invalid expression format: {expr}")
        target, rhs = expr.split("=", 1)
        target = target.strip()
        rhs = rhs.strip()
        if not target:
            raise ValueError(f"Invalid assignment target in expression: {expr}")

        try:
            # Evaluate the RHS using a restricted global scope
            rhs_processed = replace_columns_in_expression(rhs)
            value = eval(rhs_processed, {"__builtins__": {}}, safe_locals)
        except Exception as e:
            raise ValueError(f"Failed to apply expression '{expr}': {str(e)}")

        # If scalar, broadcast; if Series/array-like, align by index
        try:
            df[target] = value
        except Exception as e:
            raise ValueError(
                f"Failed assigning result of expression '{expr}' to column '{target}': {str(e)}"
            )

        # Keep locals in sync if the new column name is identifier-safe
        if isinstance(target, str) and target.isidentifier():
            safe_locals[target] = df[target]

    return df


def get_expression(columns):
    expression = []
    for col in columns:
        cleaned_expr = re.sub(r"\{(.*?)\}", r"\1", col.computationcol or "")
        expression.append(f"{col.columnname.strip()} = {cleaned_expr.strip()}")
    return expression


def update_add_on_columns(df: pd.DataFrame, columns):
    expression = get_expression(columns)

    if not expression:
        return df

    return apply_multiple_expressions(df, expressions=expression)
