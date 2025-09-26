from rest_framework import serializers


class FilePreviewSerializer(serializers.Serializer):
    path = serializers.CharField(required=False)
    file = serializers.FileField(required=False)

    file_type_extension = serializers.CharField(required=False)
    sheet_name = serializers.CharField(required=False)
    named_range = serializers.CharField(required=False)
    header = serializers.BooleanField(required=False, default=True)
    skip_blank_rows = serializers.BooleanField(required=False, default=True)
    delimiter = serializers.CharField(required=False, default=",")
    quoting = serializers.IntegerField(required=False, default=0)

    columns = serializers.ListField(
        child=serializers.CharField(), required=False
    )
    filters = serializers.DictField(
        child=serializers.CharField(), required=False)

    def validate(self, data):
        if not data.get('path') and not self.context.get('request').FILES.get('file'):
            raise serializers.ValidationError(
                "Either 'file' or 'path' must be provided.")
        return data
