from rest_framework import serializers


class DBColumnRequestSerializer(serializers.Serializer):
    db_type = serializers.ChoiceField(
        choices=["postgres", "sqlserver", "oracle"]
    )
    host = serializers.CharField()
    port = serializers.IntegerField()
    dbname = serializers.CharField()
    user = serializers.CharField()
    password = serializers.CharField()
    service_name = serializers.CharField(required=False, allow_blank=True)
    dsn = serializers.CharField(required=False, allow_blank=True)
    schema = serializers.CharField()
    object_name = serializers.CharField()
    object_type = serializers.ChoiceField(
        choices=["table", "view", "procedure"],
        required=False,
        default="table"
    )
    preview = serializers.BooleanField(
        required=False,
        default=True,
        help_text="Whether to fetch only a preview (True) or full data (False)"
    )
