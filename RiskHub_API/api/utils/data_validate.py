import json
import re
import pandas as pd


def validate_value(value, rules, col_name):
    errors = []

    if isinstance(rules, str):
        try:
            rules = json.loads(rules)
        except json.JSONDecodeError:
            errors.append(f"{col_name} has invalid JSON in validationcol.")
            return errors

    if not isinstance(rules, dict):
        errors.append(f"{col_name} validation rules must be a JSON object.")
        return errors

    # Required
    if rules.get("required", False):
        if value in [None, "", "null", "NaN"] or (pd.isna(value)):
            errors.append(f"{col_name} is required.")

    # Min
    if "min" in rules:
        try:
            if pd.notna(value) and float(value) < float(rules["min"]):
                errors.append(f"{col_name} < min {rules['min']}")
        except Exception:
            errors.append(f"{col_name} value not comparable with min")

    # Max
    if "max" in rules:
        try:
            if pd.notna(value) and float(value) > float(rules["max"]):
                errors.append(f"{col_name} > max {rules['max']}")
        except Exception:
            errors.append(f"{col_name} value not comparable with max")

    # Regex
    if "regex" in rules:
        if pd.notna(value):
            if not re.fullmatch(rules["regex"], str(value)):
                errors.append(f"{col_name} does not match regex")

    # In
    if "in" in rules:
        allowed_values = rules["in"]
        if str(value) not in [str(v) for v in allowed_values]:
            errors.append(f"{col_name} must be one of {allowed_values}")

    return errors


def validate_rows_against_config(valid_rows, columns_config):
    validated_rows = []
    invalid_rows = []

    for row in valid_rows:
        row_errors = []

        for col in columns_config:
            col_name = col.columnname.strip().lower()
            validation = col.validationcol

            if not validation:
                continue

            try:
                rules = json.loads(validation)
            except json.JSONDecodeError:
                row_errors.append(f"{col_name}: invalid validation JSON")
                continue

            row_errors.extend(validate_value(
                row.get(col_name), rules, col_name))

        if row_errors:
            row_with_error = dict(row)
            row_with_error["__error__"] = row_errors
            invalid_rows.append(row_with_error)
        else:
            validated_rows.append(row)

    return validated_rows, invalid_rows
