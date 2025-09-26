from django.db import models
from datetime import datetime

# Create your models here.
class CardConfig(models.Model):
    card_id=models.BigAutoField(primary_key=True)
    attr_name=models.CharField(max_length=255)
    title = models.CharField(max_length=255)
    seq_number= models.IntegerField(null=True)
    is_selected = models.BooleanField(default=False)
    background_color=models.CharField(max_length=20,null=True)
    font_color=models.CharField(max_length=20,null=True)
    created_by=models.CharField(max_length=255)
    created_on=models.DateTimeField(default=datetime.now)
    modified_by = models.CharField(max_length=255,null=True)
    modified_on = models.DateTimeField(null=True,blank=True)

    class Meta:
        db_table = 'card_config'
        constraints = [
            models.UniqueConstraint(fields=['attr_name'], name='unique_attribute_name')
        ]

    def __str__(self):
        return self.attr_name

# Create your models here.
class CardValue(models.Model):
    id=models.BigAutoField(primary_key=True)
    card_id=models.ForeignKey(CardConfig, on_delete=models.CASCADE, related_name='card_values',db_column='card_id')
    eff_date=models.DateField()
    value=models.DecimalField(decimal_places=6,max_digits=26)
    created_by=models.CharField(max_length=255)
    created_on=models.DateTimeField(default=datetime.now)
    modified_by = models.CharField(max_length=255,null=True)
    modified_on = models.DateTimeField(null=True,blank=True)

    class Meta:
        db_table = 'card_value'
        constraints = [
            models.UniqueConstraint(fields=['card_id','eff_date'], name='unique_card_value_date')
        ]
