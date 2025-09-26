from django.db import transaction
from rest_framework import status, viewsets
from rest_framework.response import Response
from api.audit.utils import create_audit_log
from ..utils.sync_physical_and_audit_tables import drop_tables_for_source_config
from ..models import SourceConfigurationModel
from ..serializers import (
    SourceConfigurationSerializer,
    SourceConfigurationWriteSerializer,
    SourceConfigurationSummarySerializer
)
from ..filters import SourceConfigurationFilter


class SourceConfigurationViewSet(viewsets.ModelViewSet):
    queryset = SourceConfigurationModel.objects.all()
    serializer_class = SourceConfigurationSerializer
    filterset_class = SourceConfigurationFilter

    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return SourceConfigurationWriteSerializer
        elif self.action == 'list':
            return SourceConfigurationSummarySerializer
        return SourceConfigurationSerializer  # default fallback

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        source_config_id = str(instance.id)
        user = request.user if request else None
        request_meta = request.META if request else None
        old_data = SourceConfigurationWriteSerializer(instance).data

        dropped_tables = []

        try:
            with transaction.atomic():
                # Collect table names before deletion
                for storage in instance.tableconfiguratons.all():
                    if storage.tablename:
                        dropped_tables.append(storage.tablename)
                    if storage.audittablename:
                        dropped_tables.append(storage.audittablename)

                # Drop physical and audit tables
                drop_tables_for_source_config(source_config_id)
                # Manually delete related models first
                instance.configurationdetails.all().delete()
                instance.columns.all().delete()
                instance.tableconfiguratons.all().delete()

                # Delete main source config record
                instance.delete()

                # Log deletion with dropped table names
                create_audit_log(
                    instance=instance,
                    action='DELETE',
                    old_data=old_data,
                    new_data=None,
                    user=user,
                    request_meta={
                        'ip': request_meta.get('REMOTE_ADDR'),
                        'path': request.path,
                        'method': request.method
                    },
                    record_id=source_config_id,
                    table_name=instance._meta.db_table,
                    model_name=instance.__class__.__name__,
                    extra_info={"dropped_tables": dropped_tables}
                )

            return Response(status=status.HTTP_204_NO_CONTENT)

        except Exception as e:
            return Response(
                {"detail": f"Delete failed: {str(e)}"},
                status=status.HTTP_400_BAD_REQUEST
            )
