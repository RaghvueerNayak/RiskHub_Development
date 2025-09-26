# import serializer from rest_framework
from rest_framework import serializers

# import model from models.py
from ..models.user import User

# Create a model serializer
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model=User
        fields='__all__'
        read_only_fields = ['user_id','created_on', 'modified_on']
