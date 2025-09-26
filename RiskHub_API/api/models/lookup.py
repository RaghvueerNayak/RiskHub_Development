from django.db import models
from datetime import datetime

# Create your models here.
class Lookup(models.Model):
    lookup_id=models.BigAutoField(primary_key=True)
    lookup_category=models.CharField(max_length=255)
    lookup_value = models.CharField(max_length=255)
    created_by=models.CharField(max_length=255)
    created_on=models.DateTimeField(default=datetime.now)
    modified_by = models.CharField(max_length=255,null=True)
    modified_on= models.DateTimeField(null=True,blank=True)

    class Meta:
        db_table='lookup_master'
        constraints = [
            models.UniqueConstraint(fields=['lookup_category','lookup_value'], name='unique_lookup')
        ]

    def __str__(self):
        return f"{self.lookup_category}-{self.lookup_value}"
