from rest_framework import serializers
from ..models import ColumnsConfigurationModel
from drf_spectacular.utils import extend_schema_field
import re


class ColumnsNodeSerializer(serializers.ModelSerializer):
    children = serializers.SerializerMethodField()

    class Meta:
        model = ColumnsConfigurationModel
        # exclude = ['columns']
        fields = [
            'id',
            'columnname',
            'displayname',
            'coldatatype',
            'colsize',
            'format',
            'isprimarycol',
            'isuniquecol',
            'isnullablecol',
            'isvisible',
            'defaultvalue',
            'helptext',
            'ordercol',
            'computationcol',
            'aggcol',
            'validationcol',
            'nodename',
            'isaddoncolumn',
            'filter',
            'parent',
            'children',
        ]

    @extend_schema_field('self')
    def get_children(self, obj):
        max_depth = self.context.get('max_depth', 2)
        current_depth = self.context.get('current_depth', 0)

        if current_depth >= max_depth:
            return []

        # Filter and sort children
        children = obj.children.all().order_by('ordercol')
        serializer = ColumnsNodeSerializer(
            children,
            many=True,
            context={**self.context, 'current_depth': current_depth + 1}
        )
        return serializer.data

    def validate_columnname(self, value):
        """
        Validates that column name:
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
