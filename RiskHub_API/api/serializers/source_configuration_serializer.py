from rest_framework import serializers
from ..models import SourceConfigurationModel, SourceDetailModel
from .source_master_serializer import SourceDetailSerializer
from .source_configuration_detail_serializer import SourceConfigurationDetailSerializer
from .column_node_seralizer import ColumnsNodeSerializer
from .storage_configuration_seralizer import StorageConfigurationSerializer


class SourceConfigurationSerializer(serializers.ModelSerializer):
    # details = SourceDetailSerializer(many=True, read_only=True)
    sourcedetails = serializers.PrimaryKeyRelatedField(
        queryset=SourceDetailModel.objects.all())
    configurationdetails = SourceConfigurationDetailSerializer(
        many=True)
    columns = serializers.SerializerMethodField()
    tableconfiguratons = serializers.SerializerMethodField()

    class Meta:
        model = SourceConfigurationModel
        fields = ['id', 'name', 'note', 'sourcedetails', 'configurationdetails', 'columns',
                  'tableconfiguratons', 'updated_at']

    def get_columns(self, obj):
        # Only root-level columns (no parent)
        root_columns = obj.columns.filter(parent__isnull=True)
        serializer = ColumnsNodeSerializer(
            root_columns, many=True, context=self.context)
        return serializer.data

    def get_tableconfiguratons(self, obj):
        # Only root-level columns (no parent)
        root_columns = obj.tableconfiguratons.filter(parent__isnull=True)
        serializer = StorageConfigurationSerializer(
            root_columns, many=True, context=self.context)
        return serializer.data

    def to_representation(self, instance):
        """Use nested serializers for output (GET)."""
        rep = super().to_representation(instance)

        # Replace ID with nested data
        rep['sourcedetails'] = SourceDetailSerializer(
            instance.sourcedetails).data

        return rep
