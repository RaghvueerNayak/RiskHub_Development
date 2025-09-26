from rest_framework import serializers
from django.utils import timezone
from ..models import UserSession

class UserSessionSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserSession
        fields = '__all__'
        read_only_fields = ('session_id',)
