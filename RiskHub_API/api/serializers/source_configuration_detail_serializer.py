from rest_framework import serializers
from ..models import SourceConfigurationDetailsModel


class SourceConfigurationDetailSerializer(serializers.ModelSerializer):

    class Meta:
        model = SourceConfigurationDetailsModel
        fields = ['id', 'configurationname', 'configurationvalue',
                  'updated_at']
