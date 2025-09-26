from ..models import ColumnsConfigurationModel
import json
from .advanced_query_filter import parse_filter_to_query


def get_node_filters(config_id, node_name="root"):
    """
    Returns the filter structure for a given node.
    """
    columns = ColumnsConfigurationModel.objects.filter(
        columns_id=config_id,
        nodename=node_name
    ).exclude(filter__isnull=True).exclude(filter__exact="")

    filter_expressions = []

    for col in columns:
        try:
            filter_data = json.loads(col.filter)
            filter_expressions.append({col.columnname: filter_data})
        except json.JSONDecodeError:
            raise ValueError(
                f"Incorrect filters applied to column {col.columnname}")

    return {
        "nodename": node_name,
        "filters": {
            "and": filter_expressions
        }
    }


def get_node_filters_query(config_id, node_name="root"):
    """
    Builds a valid Pandas query string based on JSON filters stored in DB.
    """
    columns = ColumnsConfigurationModel.objects.filter(
        columns_id=config_id,
        nodename=node_name
    ).exclude(filter__isnull=True).exclude(filter__exact="")

    expressions = []

    for col in columns:
        colname = col.columnname.strip()
        filter_str = col.filter.strip()

        # Use backticks if column names have spaces
        if " " in colname:
            colname = f"`{colname}`"

        parsed_expr = parse_filter_to_query(colname, filter_str)
        expressions.append(parsed_expr)

    return " and ".join(expressions)
