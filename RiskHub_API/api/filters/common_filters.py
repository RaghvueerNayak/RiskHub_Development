import django_filters


class CommonFilters(django_filters.FilterSet):
    created_at = django_filters.DateFromToRangeFilter()
    is_active = django_filters.BooleanFilter()

    class Meta:
        abstract = True  # This allows it to be inherited, not used directly
