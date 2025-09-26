import django_filters
from ..models import SourceMasterModel


class SourceMasterFilter (django_filters.FilterSet):
    is_active = django_filters.BooleanFilter(field_name="is_active")

    class Meta:
        model = SourceMasterModel
        fields = ['is_active']
