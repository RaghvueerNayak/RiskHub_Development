from rest_framework import serializers
from ..models import SourceConfigurationModel, source_master


class SourceConfigurationSummarySerializer(serializers.ModelSerializer):
    source_name = serializers.CharField(
        source='sourcedetails.name', read_only=True)
    source_type = serializers.CharField(
        source='sourcedetails.master.name', read_only=True)
    source_path = serializers.SerializerMethodField()

    class Meta:
        model = SourceConfigurationModel
        fields = ['id', 'name', 'source_name', 'source_type',
                  'source_path', 'updated_by', 'updated_at']

    def get_source_path(self, obj):
        path_detail = obj.configurationdetails.filter(
            configurationname__in=['path', 'apiBaseUrl']
        ).first()
        return path_detail.configurationvalue if path_detail else None
