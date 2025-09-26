from rest_framework import viewsets, filters
from rest_framework.permissions import IsAuthenticated
from ..serializers import AuditLogSerializer
from ..models import AuditLog


class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AuditLog.objects.all()
    serializer_class = AuditLogSerializer
    # permission_classes = [IsAuthenticated]

    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['model_name', 'record_id', 'action']
    ordering_fields = ['timestamp']
    ordering = ['-timestamp']

    def get_queryset(self):
        queryset = super().get_queryset()

        model = self.request.query_params.get('model_name')
        record_id = self.request.query_params.get('record_id')
        action = self.request.query_params.get('action')

        if model:
            queryset = queryset.filter(model_name__iexact=model)
        if record_id:
            queryset = queryset.filter(record_id=record_id)
        if action:
            queryset = queryset.filter(action__iexact=action)

        return queryset

    def changes(self, obj):
        return f"Before: {obj.old_data}\nAfter: {obj.new_data}"
