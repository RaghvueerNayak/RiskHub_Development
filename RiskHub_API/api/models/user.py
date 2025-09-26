from django.db import models
from datetime import datetime

# Create your models here.
class User(models.Model):
    user_id=models.BigAutoField(primary_key=True)
    user_name=models.CharField(max_length=255)
    user_email = models.EmailField()
    phone = models.CharField(max_length=20, blank=True, null=True)
    address = models.TextField(blank=True, null=True)
    city = models.CharField(max_length=255, blank=True, null=True)
    state = models.CharField(max_length=255, blank=True, null=True)
    country = models.CharField(max_length=255, blank=True, null=True)
    zip = models.CharField(max_length=20, blank=True, null=True)
    company = models.CharField(max_length=255, blank=True, null=True)
    department = models.CharField(max_length=255, blank=True, null=True)
    title = models.CharField(max_length=255, blank=True, null=True)
    created_by=models.CharField(max_length=255)
    created_on=models.DateTimeField(default=datetime.now)
    modified_by = models.CharField(max_length=255,null=True)
    modified_on = models.DateTimeField(null=True,blank=True)

    class Meta:
        db_table = 'app_user'
        constraints = [
            models.UniqueConstraint(fields=['user_name'], name='unique_user_name')
        ]

    def __str__(self):
        return self.user_name