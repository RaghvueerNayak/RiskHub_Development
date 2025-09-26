from django.db import models
from datetime import datetime

# Create your models here.
class Layout(models.Model):
    layout_id=models.BigAutoField(primary_key=True)
    layout_name=models.CharField(max_length=255)
    layout_metadata=models.TextField()
    created_by=models.CharField(max_length=255)
    created_on=models.DateTimeField(default=datetime.now)
    modified_by = models.CharField(max_length=255,null=True)
    modified_on= models.DateTimeField(null=True,blank=True)

    class Meta:
        db_table='layout_master'
        constraints = [
            models.UniqueConstraint(fields=['layout_name'], name='unique_layout_name')
        ]

    def __str__(self):
        return self.layout_name
