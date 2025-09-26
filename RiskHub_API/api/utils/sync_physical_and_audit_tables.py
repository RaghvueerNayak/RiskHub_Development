from django.db import connection, transaction
from ..models import StorageConfigurationModel, ColumnsConfigurationModel, SourceConfigurationModel

SCHEMA_NAME = "usercustom"

SQL_TYPE_MAPPING = {
    "string": "VARCHAR",
    "integer": "INTEGER",
    "biginteger": "BIGINT",
    "float": "NUMERIC",
    "number": "NUMERIC",
    "boolean": "BOOLEAN",
    "datetime": "TIMESTAMP",
    "text": "TEXT",
    "json": "JSONB"
}


def sync_physical_and_audit_tables(source_config, sync_schema=False):
    with connection.cursor() as cursor, transaction.atomic():
        cursor.execute(f"CREATE SCHEMA IF NOT EXISTS {SCHEMA_NAME};")
        response_ddls = []

        storage_configs = StorageConfigurationModel.objects.filter(
            tableconfiguratons=source_config)
        for storage in storage_configs:
            table_name = storage.tablename
            audit_table_name = storage.audittablename
            parent_node = storage.parent
            node_name = storage.nodename

            columns_config = ColumnsConfigurationModel.objects.filter(
                columns=source_config, nodename=node_name)

            if not table_name:
                raise ValueError(
                    f"Missing table name for node name: {node_name}")

            if not columns_config.exists():
                raise ValueError(
                    f"Missing columns for storage node name: {node_name}")

            ddl_main, primary_key = _generate_create_table_sql(
                table_name, columns_config, parent_table=parent_node.tablename if parent_node else None, is_audit=False)

            ddl_audit = None
            if audit_table_name:
                ddl_audit, _ = _generate_create_table_sql(
                    audit_table_name, columns_config, is_audit=True, original_table=table_name)

            cursor.execute(ddl_main)
            if sync_schema:
                _synchronize_table_schema(
                    cursor, table_name, columns_config, primary_key, parent_node)

            if ddl_audit:
                cursor.execute(ddl_audit)

            response_ddls.append({
                "table": table_name,
                "ddl_main": ddl_main,
                "ddl_audit": ddl_audit
            })

    return response_ddls


def _generate_create_table_sql(table_name, columns, is_audit=False, parent_table=None, original_table=None):
    column_definitions = []
    valid_types = set(SQL_TYPE_MAPPING.keys())
    primary_keys = []

    for col in columns:
        colname = col.columnname
        datatype_key = col.coldatatype.lower()
        if datatype_key not in valid_types:
            raise ValueError(
                f"Unsupported data type: {datatype_key} for column {colname}")

        coltype = SQL_TYPE_MAPPING[datatype_key]
        if coltype in ["NUMERIC", "FLOAT"] and col.colsize:
            precision = str(col.colsize).replace('.', ',')
            coltype += f"({precision})"
        elif coltype in ["VARCHAR"] and col.colsize:
            precision = int(col.colsize)
            coltype += f"({precision})"

        col_line = f'"{colname}" {coltype}'
        if not col.isnullablecol:
            col_line += " NOT NULL"
        if col.defaultvalue:
            col_line += f" DEFAULT '{col.defaultvalue}'"
        if col.isuniquecol:
            col_line += " UNIQUE"
        column_definitions.append(col_line)

        if col.isprimarycol and not is_audit:
            primary_keys.append(colname)

    if parent_table and not is_audit:
        parent_fk = f'"{parent_table}_id" UUID REFERENCES {SCHEMA_NAME}."{parent_table}"("id") ON DELETE CASCADE'
        column_definitions.append(parent_fk)

    if is_audit:
        column_definitions.insert(
            0, '"auditid" UUID PRIMARY KEY DEFAULT gen_random_uuid()')
        # if not primary_keys:
        #   raise ValueError("Primary key not found for audit FK constraint.")
        # for pk in primary_keys:
        #   column_definitions.append(
        #      f'FOREIGN KEY ("{pk}") REFERENCES {SCHEMA_NAME}."{original_table}"("{pk}") ON DELETE CASCADE'
        # )
        column_definitions.append(
            '"audit_timestamp" TIMESTAMP DEFAULT CURRENT_TIMESTAMP')
        column_definitions.append(
            '"audit_action" VARCHAR(10) NOT NULL CHECK ("audit_action" IN (\'Created\', \'Updated\', \'Deleted\'))'
        )

    
    if primary_keys and not is_audit:
        pk_cols_quoted = ', '.join(f'"{pk}"' for pk in primary_keys)
        column_definitions.append(f'PRIMARY KEY ({pk_cols_quoted})')

    # ✅ Build the joined columns outside the f-string expression
    columns_sql = ",\n  ".join(column_definitions)

    ddl = (
            f'CREATE TABLE IF NOT EXISTS {SCHEMA_NAME}."{table_name}" (\n'
            f'  {columns_sql}\n'
            f');'
        )
    return ddl, primary_keys

def _synchronize_table_schema(cursor, table_name, columns_config, primary_keys, parent_node=None):
    existing_columns_query = f'''
        SELECT column_name, data_type, is_nullable, column_default,
        numeric_precision,numeric_scale,character_maximum_length
        FROM information_schema.columns
        WHERE table_schema = '{SCHEMA_NAME}' AND table_name = '{table_name}';
    '''
    cursor.execute(existing_columns_query)
    raw_columns = cursor.fetchall()

    pk_query = f'''
        SELECT a.attname
        FROM pg_index i
        JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = ANY(i.indkey)
        WHERE i.indrelid = '{SCHEMA_NAME}.{table_name}'::regclass AND i.indisprimary;
    '''
    cursor.execute(pk_query)
    existing_pks = set(row[0] for row in cursor.fetchall())

    # Fetch existing unique constraints
    unique_query = f'''
        SELECT a.attname
        FROM pg_constraint c
        JOIN pg_class t ON c.conrelid = t.oid
        JOIN pg_namespace n ON n.oid = t.relnamespace
        JOIN pg_attribute a ON a.attrelid = t.oid AND a.attnum = ANY(c.conkey)
        WHERE c.contype = 'u' AND n.nspname = '{SCHEMA_NAME}' AND t.relname = '{table_name}';
    '''
    cursor.execute(unique_query)
    existing_uniques = set(row[0] for row in cursor.fetchall())

    postgres_type_aliases = {
        "CHARACTER VARYING": "VARCHAR",
        "INTEGER": "INTEGER",
        "BIGINT": "BIGINT",
        "NUMERIC": "NUMERIC",
        "BOOLEAN": "BOOLEAN",
        "TIMESTAMP": "TIMESTAMP",
        "TEXT": "TEXT",
        "JSONB": "JSONB"
    }

    existing_columns = {}
    for row in raw_columns:
        colname = row[0]
        data_type = postgres_type_aliases.get(
            (row[1] or "").upper(), (row[1] or "").upper())
        is_nullable = (colname not in existing_pks) and (row[2] == "YES")
        default_value = row[3] if len(row) > 3 else None
        precision = int(row[4]) if len(
            row) > 4 and row[4] is not None else None
        scale = int(row[5]) if len(row) > 5 and row[5] is not None else None
        char_max_length = int(row[6]) if len(
            row) > 6 and row[6] is not None else None

        existing_columns[colname] = {
            "data_type": data_type,
            "is_nullable": is_nullable,
            "default": default_value,
            "precision": f"{precision},{scale}",
            "char_max_length": char_max_length
        }

    ddl_changes = []
    valid_types = set(SQL_TYPE_MAPPING.keys())

    configured_pks = set(
        col.columnname for col in columns_config if col.isprimarycol)

    configured_uniques = set(
        col.columnname for col in columns_config if col.isuniquecol)

    if configured_pks != existing_pks:
        cursor.execute(f'''
            SELECT constraint_name
            FROM information_schema.table_constraints
            WHERE table_schema = '{SCHEMA_NAME}' AND table_name = '{table_name}'
            AND constraint_type = 'PRIMARY KEY';
        ''')
        pk_constraint = cursor.fetchone()
        if pk_constraint:
            pk_constraint_name = pk_constraint[0]
            ddl_changes.append(
                f'ALTER TABLE {SCHEMA_NAME}."{table_name}" DROP CONSTRAINT "{pk_constraint_name}";')

    # Drop existing unique constraints not in config
    if existing_uniques != configured_uniques:
        cursor.execute(f'''
            SELECT constraint_name, column_name
            FROM information_schema.constraint_column_usage
            WHERE table_schema = '{SCHEMA_NAME}' AND table_name = '{table_name}' AND constraint_name LIKE '%_key';
        ''')
        unique_constraints = cursor.fetchall()
        for constraint_name, column in unique_constraints:
            if column not in configured_uniques:
                ddl_changes.append(
                    f'ALTER TABLE {SCHEMA_NAME}."{table_name}" DROP CONSTRAINT "{constraint_name}";'
                )

    for col in columns_config:
        colname = col.columnname
        datatype_key = col.coldatatype.lower()
        if datatype_key not in valid_types:
            raise ValueError(f"Unsupported data type: {datatype_key}")

        expected_type = SQL_TYPE_MAPPING[datatype_key]
        type_base = expected_type.split("(")[0]
        expected_default = f"'{col.defaultvalue}'" if col.defaultvalue else None

        if colname not in existing_columns:
            line = f'ALTER TABLE {SCHEMA_NAME}."{table_name}" ADD COLUMN "{colname}" {expected_type}'
            if not col.isnullablecol:
                line += " NOT NULL"
            if expected_default:
                line += f" DEFAULT {expected_default}"
            ddl_changes.append(line + ";")
        else:
            existing = existing_columns[colname]
            existing_type = existing["data_type"]
            existing_nullable = existing["is_nullable"]
            existing_default = existing["default"]

            # --- Handle NUMERIC(p,s) ---
            if type_base == "NUMERIC":
                expected_precision_str = str(col.colsize or 0)
                expected_precision = expected_precision_str.replace('.', ',')
                # expected_scale = int(col.colscale or 0)
                if (
                    existing_type != "NUMERIC" or
                    existing.get("precision") != expected_precision
                ):
                    ddl_changes.append(
                        f'ALTER TABLE {SCHEMA_NAME}."{table_name}" ALTER COLUMN "{colname}" TYPE NUMERIC({expected_precision});'
                    )

            # --- Handle VARCHAR(n) ---
            elif type_base == "VARCHAR":
                expected_length = int(col.colsize or 0)
                if (
                    existing_type != "VARCHAR" or
                    existing.get("char_max_length") != expected_length
                ):
                    ddl_changes.append(
                        f'ALTER TABLE {SCHEMA_NAME}."{table_name}" ALTER COLUMN "{colname}" TYPE VARCHAR({expected_length});'
                    )

            # --- Fallback for other type changes ---
            elif existing_type != type_base:
                ddl_changes.append(
                    f'ALTER TABLE {SCHEMA_NAME}."{table_name}" ALTER COLUMN "{colname}" TYPE {expected_type};'
                )

            if colname not in existing_pks and col.isnullablecol != existing_nullable:
                ddl_changes.append(
                    f'ALTER TABLE {SCHEMA_NAME}."{table_name}" ALTER COLUMN "{colname}" '
                    + ("DROP NOT NULL;" if col.isnullablecol else "SET NOT NULL;")
                )

            if col.isuniquecol and colname not in existing_uniques:
                ddl_changes.append(
                    f'ALTER TABLE {SCHEMA_NAME}."{table_name}" ADD CONSTRAINT uq_{table_name}_{colname} UNIQUE ("{colname}");'
                )

            if (expected_default or '') != (existing_default or ''):
                if expected_default:
                    ddl_changes.append(
                        f'ALTER TABLE {SCHEMA_NAME}."{table_name}" ALTER COLUMN "{colname}" SET DEFAULT {expected_default};'
                    )
                else:
                    ddl_changes.append(
                        f'ALTER TABLE {SCHEMA_NAME}."{table_name}" ALTER COLUMN "{colname}" DROP DEFAULT;'
                    )

    if configured_pks != existing_pks and len(configured_pks) > 0:
        pk_cols_quoted = ', '.join(f'"{c}"' for c in configured_pks)
        ddl_changes.append(
            f'ALTER TABLE {SCHEMA_NAME}."{table_name}" ADD PRIMARY KEY ({pk_cols_quoted});'
        )

    if parent_node:
        fk_col = f'{parent_node.tablename}_id'
        cursor.execute(f'''
            SELECT constraint_name
            FROM information_schema.constraint_column_usage
            WHERE table_schema = '{SCHEMA_NAME}' AND table_name = '{table_name}' AND column_name = '{fk_col}';
        ''')
        fk_constraint = cursor.fetchone()
        if not fk_constraint:
            ddl_changes.append(
                f'ALTER TABLE {SCHEMA_NAME}."{table_name}" ADD CONSTRAINT fk_{table_name}_{fk_col} FOREIGN KEY ("{fk_col}") REFERENCES {SCHEMA_NAME}."{parent_node.tablename}"("id") ON DELETE CASCADE;'
            )

    for ddl in ddl_changes:
        cursor.execute(ddl)


def drop_tables_for_source_config(source_config_id):
    with connection.cursor() as cursor, transaction.atomic():
        try:
            source_config = SourceConfigurationModel.objects.filter(
                id=source_config_id).first()

            for storage in StorageConfigurationModel.objects.filter(
                    tableconfiguratons=source_config).iterator():
                table_name = storage.tablename
                audit_table_name = storage.audittablename
                cursor.execute(
                    f'DROP TABLE IF EXISTS {SCHEMA_NAME}."{table_name}" CASCADE;')
                if audit_table_name:
                    cursor.execute(
                        f'DROP TABLE IF EXISTS {SCHEMA_NAME}."{audit_table_name}" CASCADE;')
        except Exception as e:
            raise
