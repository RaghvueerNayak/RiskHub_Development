from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from ..models import StorageConfigurationModel
from ..serializers import StorageConfigurationSerializer


class StorageConfigurationViewSet(viewsets.ModelViewSet):
    queryset = StorageConfigurationModel.objects.all()
    serializer_class = StorageConfigurationSerializer

    def get_queryset(self):
        # Return only root nodes (where parent is None)
        return StorageConfigurationModel.objects.filter(parent__isnull=True)

    def get_serializer_context(self):
        return {
            **super().get_serializer_context(),
            # allow override via ?depth=
            'max_depth': int(self.request.query_params.get('depth', 2)),
            'current_depth': 1
        }
