# import serializer from rest_framework
from rest_framework import serializers
from datetime import datetime

# import model from models.py
from ..models import CardConfig,CardValue

# Create a model serializer
class CardSerializer(serializers.ModelSerializer):
    class Meta:
        model=CardConfig
        fields='__all__'
        read_only_fields = ['card_id','created_on', 'modified_on']

    def create(self, validated_data):
        # Set created_on to current DateTime
        validated_data['created_on'] = datetime.now()

        # Create the new record
        return super().create(validated_data)

    def update(self, instance, validated_data):
        # Set modified_on to current DateTime
        instance.modified_on = datetime.now()

        # Update the instance with the validated data
        return super().update(instance, validated_data)

class CardValueSerializer(serializers.ModelSerializer):
    class Meta:
        model = CardValue
        fields = '__all__'

