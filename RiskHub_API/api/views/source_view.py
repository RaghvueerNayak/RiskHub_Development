from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from ..models import SourceMasterModel
from ..serializers import SourceMasterSerializer
from ..filters import SourceMasterFilter


class SourceViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = SourceMasterModel.objects.all()
    serializer_class = SourceMasterSerializer
    filterset_class = SourceMasterFilter
