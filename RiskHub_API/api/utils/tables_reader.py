from django.db import connection


def list_tables_and_views_in_schema(schema_name):
    with connection.cursor() as cursor:
        cursor.execute("""
            SELECT table_name, table_type 
            FROM information_schema.tables 
            WHERE table_schema = %s;
        """, [schema_name])
        return [
            {"name": row[0], "type": row[1]}  # 'BASE TABLE' or 'VIEW'
            for row in cursor.fetchall()
        ]
