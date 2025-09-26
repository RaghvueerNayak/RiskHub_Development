# audit/utils.py

from .models import AuditLog
import uuid
import json


def serialize_for_json(obj):
    """Recursively convert UUIDs to strings in a dict."""
    if isinstance(obj, dict):
        return {k: serialize_for_json(v) for k, v in obj.items()}
    elif isinstance(obj, list):
        return [serialize_for_json(i) for i in obj]
    elif isinstance(obj, uuid.UUID):
        return str(obj)
    return obj


def create_audit_log(instance, action, old_data=None, new_data=None, user=None, request_meta=None, record_id=None, table_name=None, model_name=None, extra_info=None):
    if not record_id:
        record_id = getattr(instance, "id", None)

    if not table_name:
        table_name = instance._meta.db_table if instance else None

    if not model_name:
        model_name = instance.__class__.__name__ if instance else None

    AuditLog.objects.create(
        table_name=table_name,
        model_name=model_name,
        record_id=record_id,
        action=action,
        old_data=old_data,
        new_data=new_data,
        changed_by=user if user and user.is_authenticated else None,
        request_meta=request_meta or {},
        extra_info=extra_info or {}
    )
