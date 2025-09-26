from rest_framework import serializers
from ..models import SourceMasterModel
from .source_detail_serializer import SourceDetailSerializer


class SourceMasterSerializer(serializers.ModelSerializer):
    details = SourceDetailSerializer(many=True)

    class Meta:
        model = SourceMasterModel
        fields = ['id', 'name', 'details']
