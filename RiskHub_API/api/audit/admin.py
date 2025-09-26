from django.contrib import admin
from .models import AuditLog


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ('model_name', 'record_id',
                    'action', 'timestamp', 'changed_by')
    readonly_fields = (
        'id', 'table_name', 'model_name', 'record_id', 'action',
        'old_data', 'new_data', 'changed_by', 'request_meta', 'timestamp', 'changes'
    )
    ordering = ['-timestamp']
    search_fields = ['model_name', 'record_id', 'changed_by__username']
