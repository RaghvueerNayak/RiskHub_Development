from rest_framework import serializers
from ..models import CryptoMinerBreakdown,Bitcoin
from datetime import datetime


class CryptoMinerBreakdownSerializer(serializers.ModelSerializer):
    class Meta:
        model = CryptoMinerBreakdown
        fields = '__all__'


class BitcoinSerializer(serializers.ModelSerializer):
    class Meta:
        model = Bitcoin
        fields = '__all__'
