import logging
import pandas as pd
import psycopg2
import pyodbc
# import cx_Oracle

logger = logging.getLogger("db_connector")


class DBConnector:
    def __init__(self, db_type, host, port, dbname, user, password, service_name=None, dsn=None):
        self.db_type = db_type.lower()
        self.host = host
        self.port = port
        self.dbname = dbname
        self.user = user
        self.password = password
        self.service_name = service_name
        self.dsn = dsn
        self.conn = self._connect()

    def _connect(self):
        if self.db_type == "postgres":
            return psycopg2.connect(
                host=self.host,
                port=self.port,
                dbname=self.dbname,
                user=self.user,
                password=self.password
            )

        elif self.db_type == "sqlserver":
            conn_str = (
                f"DRIVER={{ODBC Driver 17 for SQL Server}};"
                f"SERVER={self.host},{self.port};DATABASE={self.dbname};"
                f"UID={self.user};PWD={self.password}"
            )
            return pyodbc.connect(conn_str)

        # elif self.db_type == "oracle":
        #     if not self.dsn:
        #         self.dsn = cx_Oracle.makedsn(self.host, self.port, service_name=self.service_name)
        #     return cx_Oracle.connect(self.user, self.password, self.dsn)

        raise ValueError(f"Unsupported DB type: {self.db_type}")

    def get_schemas(self):
        cursor = self.conn.cursor()

        if self.db_type == "postgres":
            cursor.execute(
                "SELECT schema_name FROM information_schema.schemata;")
        elif self.db_type == "sqlserver":
            cursor.execute("SELECT name FROM sys.schemas;")
        elif self.db_type == "oracle":
            cursor.execute("SELECT username FROM all_users;")
        else:
            raise ValueError("Unsupported DB type for schemas")

        return [row[0] for row in cursor.fetchall()]

    def get_db_objects(self, schema):
        cursor = self.conn.cursor()

        if self.db_type == "postgres":
            cursor.execute("""
                SELECT table_name, table_type
                FROM information_schema.tables
                WHERE table_schema = %s;
            """, (schema,))
            tables = cursor.fetchall()

            cursor.execute("""
                SELECT routine_name
                FROM information_schema.routines
                WHERE routine_schema = %s;
            """, (schema,))
            procedures = cursor.fetchall()

        elif self.db_type == "sqlserver":
            cursor.execute(f"""
                SELECT TABLE_NAME, TABLE_TYPE
                FROM INFORMATION_SCHEMA.TABLES
                WHERE TABLE_SCHEMA = '{schema}';
            """)
            tables = cursor.fetchall()

            cursor.execute(f"""
                SELECT SPECIFIC_NAME
                FROM INFORMATION_SCHEMA.ROUTINES
                WHERE ROUTINE_SCHEMA = '{schema}';
            """)
            procedures = cursor.fetchall()

        elif self.db_type == "oracle":
            cursor.execute(f"""
                SELECT object_name, object_type
                FROM all_objects
                WHERE owner = '{schema.upper()}'
                AND object_type IN ('TABLE', 'VIEW');
            """)
            tables = cursor.fetchall()

            cursor.execute(f"""
                SELECT object_name
                FROM all_objects
                WHERE object_type = 'PROCEDURE' AND owner = '{schema.upper()}';
            """)
            procedures = cursor.fetchall()

        else:
            raise ValueError("Unsupported DB type for object fetching")

        return {
            "tables_and_views": [{"name": name, "type": obj_type} for name, obj_type in tables],
            "procedures": [proc[0] for proc in procedures]
        }

    def get_columns_metadata(self, object_name, schema=None, object_type="table"):
        cursor = self.conn.cursor()

        if object_type.lower() in ["table", "view"]:
            if self.db_type == "postgres":
                cursor.execute("""
                    SELECT column_name, data_type, character_maximum_length, is_nullable
                    FROM information_schema.columns
                    WHERE table_name = %s AND table_schema = %s;
                """, (object_name, schema))

            elif self.db_type == "sqlserver":
                cursor.execute(f"""
                    SELECT COLUMN_NAME, DATA_TYPE, CHARACTER_MAXIMUM_LENGTH, IS_NULLABLE
                    FROM INFORMATION_SCHEMA.COLUMNS
                    WHERE TABLE_NAME = '{object_name}' AND TABLE_SCHEMA = '{schema}';
                """)

            elif self.db_type == "oracle":
                cursor.execute(f"""
                    SELECT COLUMN_NAME, DATA_TYPE, DATA_LENGTH, NULLABLE
                    FROM ALL_TAB_COLUMNS
                    WHERE TABLE_NAME = '{object_name.upper()}' AND OWNER = '{schema.upper()}';
                """)

        elif object_type.lower() == "procedure":
            if self.db_type == "postgres":
                cursor.execute("""
                    SELECT parameter_name, data_type, parameter_mode
                    FROM information_schema.parameters
                    WHERE specific_schema = %s AND specific_name = %s;
                """, (schema, object_name))
                return [
                    {
                        "column_name": row[0],
                        "data_type": row[1],
                        "size": None,
                        "is_nullable": True
                    }
                    for row in cursor.fetchall()
                ]

            elif self.db_type == "sqlserver":
                cursor.execute(f"""
                    SELECT PARAMETER_NAME, DATA_TYPE
                    FROM INFORMATION_SCHEMA.PARAMETERS
                    WHERE SPECIFIC_SCHEMA = '{schema}' AND SPECIFIC_NAME = '{object_name}';
                """)
                return [
                    {
                        "column_name": row[0],
                        "data_type": row[1],
                        "size": None,
                        "is_nullable": True
                    }
                    for row in cursor.fetchall()
                ]

            elif self.db_type == "oracle":
                cursor.execute(f"""
                    SELECT ARGUMENT_NAME, DATA_TYPE, IN_OUT
                    FROM ALL_ARGUMENTS
                    WHERE OBJECT_NAME = '{object_name.upper()}' AND OWNER = '{schema.upper()}';
                """)
                return [
                    {
                        "column_name": row[0] or "RETURN_VALUE",
                        "data_type": row[1],
                        "size": None,
                        "is_nullable": True
                    }
                    for row in cursor.fetchall()
                ]

            else:
                raise ValueError(
                    "Procedure metadata not supported for this DB type")

        else:
            raise ValueError("Unsupported object type for column metadata")

        results = cursor.fetchall()
        columns = []
        for row in results:
            col_name = row[0]
            data_type = row[1]
            size = row[2]
            is_nullable = row[3] in ["YES", "Y", "NULLABLE", "YES"]
            columns.append({
                "columnname": col_name,
                "displayname":col_name,
                "data_type": data_type,
                "size": size,
                "is_nullable": is_nullable
            })

        return columns

    def fetch_table_preview(self, table_name, schema=None, limit=5):
        schema_prefix = f"{schema}." if schema else ""
        full_table = f"{schema_prefix}{table_name}"

        if self.db_type == "oracle":
            query = f"SELECT * FROM {full_table}"
            if limit:
                query += f" FETCH FIRST {limit} ROWS ONLY"
        else:
            query = f"SELECT * FROM {full_table}"
            if limit:
                query += f" LIMIT {limit}"

        logger.info(f"Executing preview query: {query}")
        df = pd.read_sql(query, self.conn)
        return df.to_dict(orient="records")

    def fetch_procedure_preview(self, object_name, schema=None):
        # Dummy preview for now, unless output is SELECT * or known structure
        # Future enhancement: accept arguments and execute
        return [{"message": f"Preview not supported directly for procedure {object_name}."}]

    def fetch_object_details(self, object_name, schema=None, object_type="table", preview=True, preview_limit=5):
        columns = self.get_columns_metadata(object_name, schema)
        preview_data = []

        if object_type.lower() in ["table", "view"]:
            # Determine number of rows based on preview flag
            limit = preview_limit if preview else None
            preview_data = self.fetch_table_preview(object_name, schema, limit)

        elif object_type.lower() == "procedure":
            # If preview=True or not, fetch procedure output (implementation depends on database)
            preview_data = self.fetch_procedure_preview(
                object_name, schema, preview)

        return {
            "columns": columns,
            "preview": preview_data
        }
