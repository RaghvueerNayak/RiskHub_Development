# import serializer from rest_framework
from rest_framework import serializers

# import model from models.py
from ..models.layout import Layout

# Create a model serializer
class LayoutSerializer(serializers.ModelSerializer):
    class Meta:
        model=Layout
        fields='__all__'
