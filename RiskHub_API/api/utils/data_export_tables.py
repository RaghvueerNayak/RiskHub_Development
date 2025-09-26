from ..models import SourceConfigurationModel, ColumnsConfigurationModel, StorageConfigurationModel
from django.db import connection

class DataExportTables:
    def read_table(self, source_id):
        try:
            source = SourceConfigurationModel.objects.get(id=source_id)
        except SourceConfigurationModel.DoesNotExist:
            raise ValueError(f"SourceConfiguration with ID {source_id} does not exist")

        # visible columns
        column_config = ColumnsConfigurationModel.objects.filter(
            columns=source, isvisible=True
        )

        # pick the root table config
        table_config = (
            StorageConfigurationModel.objects
            .filter(tableconfiguratons=source, nodename__iexact="root")
            .first()
        )
        if not table_config:
            raise ValueError("No storage configuration with nodename='root' found for this source")

        return self.read_data(column_config, table_config)

    def read_data(self, column_config, table_config, schema="usercustom"):
        if not table_config or not table_config.tablename:
            raise ValueError("Invalid table configuration")

        # If no visible columns, fall back to all (*)
        if column_config.exists():
            column_str = ", ".join(f'"{col.columnname}"' for col in column_config)
        else:
            column_str = "*"  # or raise, depending on your business rule

        table_name = table_config.tablename

        try:
            with connection.cursor() as cursor:
                # Identifier quoting: schema and table are quoted; columns already handled above
                sql = f'SELECT {column_str} FROM "{schema}"."{table_name}"'
                cursor.execute(sql)
                columns = [col[0] for col in cursor.description] if cursor.description else []
                rows = cursor.fetchall()

            return {
                "columns": columns,
                "rows": [dict(zip(columns, row)) for row in rows],
            }
        except Exception as e:
            # ❌ f-string with dict literal caused your SyntaxError
            # ✅ either wrap the message:
            # raise ValueError(f"read_data failed: {e}")
            # ✅ or pass a dict (useful to keep structure):
            raise ValueError({"error": str(e), "table": table_name, "schema": schema})
