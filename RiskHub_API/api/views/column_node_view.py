from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from ..models import ColumnsConfigurationModel
from ..serializers import ColumnsNodeSerializer


class ColumNodeViewSet(viewsets.ModelViewSet):
    queryset = ColumnsConfigurationModel.objects.all()
    serializer_class = ColumnsNodeSerializer

    def get_queryset(self):
        # Return only root nodes (where parent is None)
        return ColumnsConfigurationModel.objects.filter(parent__isnull=True).order_by('ordercol')

    def get_serializer_context(self):
        return {
            **super().get_serializer_context(),
            # allow override via ?depth=
            'max_depth': int(self.request.query_params.get('depth', 2)),
            'current_depth': 1
        }
