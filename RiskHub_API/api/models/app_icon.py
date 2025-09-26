from django.db import models
from datetime import datetime

# Create your models here.
class AppIcons(models.Model):
    icon_id=models.BigAutoField(primary_key=True)
    icon_name = models.CharField(max_length=255)
    icon_library=models.CharField(max_length=255)
    created_by=models.CharField(max_length=255)
    created_on=models.DateTimeField(default=datetime.now)
    modified_by = models.CharField(max_length=255,null=True)
    modified_on = models.DateTimeField(null=True,blank=True)

    class Meta:
        db_table = 'app_icon'

    def __str__(self):
        return self.icon_name
