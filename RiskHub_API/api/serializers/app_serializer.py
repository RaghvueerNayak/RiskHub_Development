# import serializer from rest_framework
from rest_framework import serializers

# import model from models.py
from ..models.app_master import AppMaster

# Create a model serializer
class AppSerializer(serializers.ModelSerializer):
    class Meta:
        model=AppMaster
        fields='__all__'
