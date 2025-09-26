# # api/audit/audit_log.py

import uuid
from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()


class AuditLog(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    table_name = models.CharField(max_length=255)
    model_name = models.CharField(max_length=255)
    record_id = models.UUIDField()
    action = models.CharField(max_length=10, choices=[(
        'CREATE', 'CREATE'), ('UPDATE', 'UPDATE'), ('DELETE', 'DELETE')])
    old_data = models.JSONField(null=True, blank=True)
    new_data = models.JSONField(null=True, blank=True)
    changed_by = models.ForeignKey(User, null=True, on_delete=models.SET_NULL)
    request_meta = models.JSONField(null=True, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)
    extra_info = models.JSONField(default=dict, blank=True)

    class Meta:
        db_table = 'audit_log'
        ordering = ['-timestamp']

    @property
    def changes(self):
        return {
            "before": self.old_data,
            "after": self.new_data
        }
