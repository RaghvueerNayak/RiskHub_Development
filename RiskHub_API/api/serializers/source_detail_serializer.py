from rest_framework import serializers
from ..models import SourceDetailModel


class SourceDetailSerializer(serializers.ModelSerializer):
    class Meta:
        model = SourceDetailModel
        fields = ['did', 'name']
