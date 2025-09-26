from rest_framework import serializers
from ..models import StorageConfigurationModel
from drf_spectacular.utils import extend_schema_field
import re


class StorageConfigurationSerializer(serializers.ModelSerializer):
    children = serializers.SerializerMethodField()

    class Meta:
        model = StorageConfigurationModel
        # exclude = ['columns']
        fields = [
            'id',
            'tablename',
            'audittablename',
            'nodename',
            'canwrite',
            'canupdate',
            'candelete',
            'canread',
            'nodename',
            'parent',
            'children',
        ]

    @extend_schema_field('self')
    def get_children(self, obj):  # <- This must match 'children'
        max_depth = self.context.get('max_depth', 2)
        current_depth = self.context.get('current_depth', 1)

        if current_depth >= max_depth:
            return []

        return StorageConfigurationSerializer(
            obj.children.all(),
            many=True,
            context={
                **self.context,
                'current_depth': current_depth + 1
            }
        ).data

    def validate_tablename(self, value):
        """
        Validates that table name:
        - is in snake_case
        - contains only lowercase letters, digits, and underscores
        - doesn't start/end with underscore
        - no special characters or spaces
        """
        pattern = r'^[a-z][a-z0-9_]*[a-z0-9]$'
        if not re.match(pattern, value):
            raise serializers.ValidationError(
                "Column name must be in snake_case: only lowercase letters, numbers, and underscores are allowed. "
                "It must start with a letter and not end with an underscore."
            )
        return value
