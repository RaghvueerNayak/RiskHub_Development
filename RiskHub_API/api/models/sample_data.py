from django.db import models
from datetime import datetime

# Create your models here.
class CryptoMinerBreakdown(models.Model):
    id=models.BigAutoField(primary_key=True)
    miner_name = models.CharField(max_length=255)
    miner_value=models.DecimalField(max_digits=10,decimal_places=2)
    crypto_name=models.CharField(max_length=255)
    year = models.IntegerField()

    class Meta:
        db_table = 'crypto_miner_breakdown'

    def __str__(self):
        return self.miner_name


class Bitcoin(models.Model):
    id=models.BigAutoField(primary_key=True)
    bitcoin_name = models.CharField(max_length=255)
    bitcoin_price=models.DecimalField(max_digits=10,decimal_places=2)
    year = models.IntegerField()

    class Meta:
        db_table = 'bitcoin'

    def __str__(self):
        return self.bitcoin_name
