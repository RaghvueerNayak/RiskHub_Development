from rest_framework import serializers


class DBMetadataRequestSerializer(serializers.Serializer):
    db_type = serializers.ChoiceField(
        choices=["postgres", "sqlserver", "oracle"])
    host = serializers.CharField()
    port = serializers.IntegerField()
    dbname = serializers.CharField()
    user = serializers.CharField()
    password = serializers.CharField()
    service_name = serializers.CharField(required=False, allow_blank=True)
    dsn = serializers.CharField(required=False, allow_blank=True)

    # Optional for metadata operations
    schema = serializers.CharField(required=False)
    object_name = serializers.CharField(required=False)
    object_type = serializers.ChoiceField(
        choices=["table", "view", "procedure"], required=False
    )
