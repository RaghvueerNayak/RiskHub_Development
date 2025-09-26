from django.db import models


class BaseModel(models.Model):
    is_active = models.BooleanField(default=True, db_column="is_active")
    created_at = models.DateTimeField(
        auto_now_add=True, db_column="created_at")  # Set only once, when created
    updated_at = models.DateTimeField(
        auto_now=True, db_column="updated_at")  # Updated on every save
    created_by = models.CharField(
        null=True,
        blank=True,
        db_column='created_by'
    )
    updated_by = models.CharField(
        null=True,
        blank=True,
        db_column='updated_by'
    )

    class Meta:
        abstract = True  # This tells Django NOT to create a separate table for this
