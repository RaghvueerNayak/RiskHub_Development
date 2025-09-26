from django.db import models
from datetime import datetime

# Create your models here.
class UserConfig(models.Model):
    config_id=models.BigAutoField(primary_key=True)
    user_email = models.EmailField()
    module_screen=models.CharField(max_length=255)
    config_key=models.CharField(max_length=50)
    config_value = models.TextField()
    is_active=models.BooleanField(default=True)
    created_by=models.CharField(max_length=255)
    created_on=models.DateTimeField(default=datetime.now)
    modified_by = models.CharField(max_length=255,null=True)
    modified_on = models.DateTimeField(null=True,blank=True)

    class Meta:
        db_table = 'user_config'

    def __str__(self):
        return self.user_email

class UserConfigAudit(models.Model):
    audit_id = models.BigAutoField(primary_key=True)
    audit_action=models.CharField(max_length=1)
    audit_datetime=models.DateTimeField(default=datetime.now)
    config_id=models.BigIntegerField()
    user_email = models.EmailField()
    module_screen=models.CharField(max_length=255)
    config_key=models.CharField(max_length=50)
    config_value = models.TextField()
    is_active=models.BooleanField(default=True)
    created_by=models.CharField(max_length=255)
    created_on=models.DateTimeField(default=datetime.now)
    modified_by = models.CharField(max_length=255,null=True)
    modified_on = models.DateTimeField(null=True,blank=True)

    class Meta:
        db_table = 'user_config_audit'
        constraints = [
            # Check that audit action must be one of ('A', 'E', 'D')
            models.CheckConstraint(check=models.Q(audit_action__in=['A', 'E', 'D']), name="check_valid_audit_action"),
        ]

    def __str__(self):
        return self.user_email

# User Session
class UserSession(models.Model):
    session_id=models.BigAutoField(primary_key=True)
    user_email = models.EmailField()
    login_time=models.DateTimeField(default=datetime.now)
    logout_time = models.DateTimeField(null=True)
    user_agent=models.CharField(max_length=255, null=True)
    status=models.CharField(max_length=1)


    class Meta:
        db_table = 'user_session'
        constraints = [
            # Check that status must be one of ('A', 'E', 'L', 'T')
            models.CheckConstraint(check=models.Q(status__in=['A', 'E', 'L', 'T']), name="check_valid_status"),
        ]

    def __str__(self):
        return self.user_email

# User Activity
class UserActivity(models.Model):
    activity_id=models.BigAutoField(primary_key=True)
    session_id=models.ForeignKey(UserSession, on_delete=models.CASCADE, related_name='user_activities',db_column='session_id')
    user_email = models.EmailField()
    activity_type = models.CharField(max_length=50)
    activity_details=models.TextField()
    activity_time=models.DateTimeField(default=datetime.now)

    class Meta:
        db_table = 'user_activity'

    def __str__(self):
        return self.user_email