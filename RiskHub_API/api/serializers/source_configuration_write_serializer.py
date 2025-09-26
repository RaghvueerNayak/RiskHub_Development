import re
from rest_framework import serializers
from ..models import (
    SourceConfigurationModel,
    SourceConfigurationDetailsModel,
    ColumnsConfigurationModel,
    StorageConfigurationModel,
)
from .source_configuration_detail_serializer import SourceConfigurationDetailSerializer
from .storage_configuration_seralizer import StorageConfigurationSerializer
from .column_node_seralizer import ColumnsNodeSerializer
from django.db import transaction
from api.audit.utils import create_audit_log
from ..utils.sync_physical_and_audit_tables import sync_physical_and_audit_tables


class SourceConfigurationWriteSerializer(serializers.ModelSerializer):
    configurationdetails = SourceConfigurationDetailSerializer(many=True)
    columns = ColumnsNodeSerializer(many=True)
    tableconfiguratons = StorageConfigurationSerializer(many=True)

    class Meta:
        model = SourceConfigurationModel
        fields = [
            'id', 'name', 'note', 'sourcedetails', 'configurationdetails',
            'columns', 'tableconfiguratons', 'updated_at'
        ]

    def create(self, validated_data):
        request = self.context.get('request')
        user = request.user if request else None
        request_meta = request.META if request else None

        details_data = validated_data.pop('configurationdetails', [])
        columns_data = validated_data.pop('columns', [])
        tableconfigs_data = validated_data.pop('tableconfiguratons', [])

        try:
            self.validate_node_names(columns_data, path='columns')
            self.validate_node_names(
                tableconfigs_data, path='tableconfiguratons')

            with transaction.atomic():
                source_config = SourceConfigurationModel.objects.create(
                    **validated_data)

                for detail in details_data:
                    SourceConfigurationDetailsModel.objects.create(
                        configurationdetails=source_config,
                        **detail
                    )

                for col in columns_data:
                    self.create_column_tree(col, source_config)

                for table in tableconfigs_data:
                    self.create_storage_configuration_tree(
                        table, source_config)

                create_audit_log(
                    instance=source_config,
                    action='CREATE',
                    old_data=None,
                    new_data=self.to_representation(source_config),
                    user=user,
                    request_meta={
                        'ip': request_meta.get('REMOTE_ADDR'),
                        'path': request.path,
                        'method': request.method
                    }
                )

                # 🔁 Sync physical + audit tables
                sync_physical_and_audit_tables(source_config)

                return source_config

        except Exception as e:
            raise serializers.ValidationError(
                {"detail": f"Failed to save configuration: {str(e)}"}
            )

    def update(self, instance, validated_data):
        request = self.context.get('request')
        user = request.user if request else None
        request_meta = request.META if request else None

        old_data = self.to_representation(instance)

        details_data = validated_data.pop('configurationdetails', None)
        columns_data = validated_data.pop('columns', None)
        tableconfigs_data = validated_data.pop('tableconfiguratons', None)

        try:
            with transaction.atomic():
                for attr, value in validated_data.items():
                    setattr(instance, attr, value)
                instance.save()

                if details_data is not None:
                    instance.configurationdetails.all().delete()
                    for detail in details_data:
                        SourceConfigurationDetailsModel.objects.create(
                            configurationdetails=instance,
                            **detail
                        )

                if columns_data is not None:
                    self.validate_node_names(columns_data, path='columns')
                    instance.columns.all().delete()
                    for col in columns_data:
                        self.create_column_tree(col, instance)

                if tableconfigs_data is not None:
                    self.validate_node_names(
                        tableconfigs_data, path='tableconfiguratons')
                    instance.tableconfiguratons.all().delete()
                    for table in tableconfigs_data:
                        self.create_storage_configuration_tree(table, instance)

                create_audit_log(
                    instance=instance,
                    action='UPDATE',
                    old_data=old_data,
                    new_data=self.to_representation(instance),
                    user=user,
                    request_meta={
                        'ip': request_meta.get('REMOTE_ADDR'),
                        'path': request.path,
                        'method': request.method
                    }
                )

                # 🔁 Sync physical + audit tables
                sync_physical_and_audit_tables(instance, True)

                return instance

        except Exception as e:
            raise serializers.ValidationError(
                {"detail": f"Failed to save configuration: {str(e)}"}
            )

    def validate_node_names(self, nodes, path='tree'):
        """
        Validates:
        - unique `columnname` or `tablename` at each level
        - max 2 children
        - no cycles
        - snake_case naming convention
        """
        def is_snake_case(name):
            return re.match(r'^[a-z][a-z0-9_]*$', name)

        def _validate_node(node, path_stack, level_names, depth=0):
            name = node.get('columnname') or node.get('tablename')
            children = node.get('children', [])

            if not name:
                raise serializers.ValidationError(
                    f"Missing name at {path} level {depth}.")

            if not is_snake_case(name):
                raise serializers.ValidationError(
                    f"Name '{name}' is not valid snake_case (only lowercase letters, digits, underscores, no spaces)."
                )

            if name in path_stack:
                raise serializers.ValidationError(
                    f"Cycle detected: '{name}' reused in its ancestry path: {path_stack}")

            if depth not in level_names:
                level_names[depth] = set()
            if name in level_names[depth]:
                raise serializers.ValidationError(
                    f"Duplicate name '{name}' at {path} level {depth}.")
            level_names[depth].add(name)

            path_stack.append(name)

            if len(children) > 2:
                raise serializers.ValidationError(
                    f"'{name}' has more than 2 children (max allowed is 2).")

            for child in children:
                _validate_node(child, path_stack, level_names, depth + 1)

            path_stack.pop()

        level_names = {}
        for root_node in nodes:
            _validate_node(root_node, [], level_names, 0)

    def create_column_tree(self, column_data, source_config, parent=None):
        children = column_data.pop('children', [])
        column_data.pop('parent', None)

        column_obj = ColumnsConfigurationModel.objects.create(
            columns=source_config,
            parent=parent,
            **column_data
        )

        for child_data in children:
            self.create_column_tree(
                child_data, source_config, parent=column_obj)

        return column_obj

    def create_storage_configuration_tree(self, storage_data, source_config, parent=None):
        children = storage_data.pop('children', [])
        storage_data.pop('parent', None)

        storage_obj = StorageConfigurationModel.objects.create(
            tableconfiguratons=source_config,
            parent=parent,
            **storage_data
        )

        for child_data in children:
            self.create_storage_configuration_tree(
                child_data, source_config, parent=storage_obj)

        return storage_obj
