import json


def parse_filter_to_query(colname, filter_str):
    """
    Converts a JSON-based filter string into a Pandas query expression.
    Example: {"in": ["Asia", "Europe"]} → 'column in ["Asia", "Europe"]'
    """
    try:
        filter_dict = json.loads(filter_str)
        expressions = []

        for op, val in filter_dict.items():
            # Handle 'in' operator specially
            if op.lower() == "in":
                # Ensure values are quoted if strings
                formatted_vals = [
                    f'"{v}"' if isinstance(v, str) else str(v)
                    for v in val
                ]
                expr = f"{colname} in [{', '.join(formatted_vals)}]"
            else:
                # Handle standard operators like >, ==, !=
                val_repr = f'"{val}"' if isinstance(val, str) else str(val)
                expr = f"{colname} {op} {val_repr}"

            expressions.append(expr)

        return " and ".join(expressions)

    except Exception as e:
        raise ValueError(f"Invalid filter format for column '{colname}': {e}")
