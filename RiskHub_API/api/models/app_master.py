from django.db import models
from datetime import datetime

# Create your models here.
class AppMaster(models.Model):
    app_id=models.BigAutoField(primary_key=True)
    app_name=models.CharField(max_length=255)
    app_details=models.TextField(null=True)
    created_by=models.CharField(max_length=255)
    created_on=models.DateTimeField(default=datetime.now)
    modified_by = models.CharField(max_length=255,null=True)
    modified_on= models.DateTimeField(null=True,blank=True)

    class Meta:
        db_table='app_master'
        constraints = [
            models.UniqueConstraint(fields=['app_name'], name='unique_app_name')
        ]

    def __str__(self):
        return self.app_name
