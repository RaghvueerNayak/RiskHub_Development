from django_filters import rest_framework as filters
from .common_filters import CommonFilters
from ..models import SourceConfigurationModel


class SourceConfigurationFilter (CommonFilters):
    # case-insensitive equality
    name = filters.CharFilter(lookup_expr='iexact')

    class Meta:
        model = SourceConfigurationModel
        fields = ['name', 'is_active']
