import uuid
from django.db import models
from .base_model import BaseModel
from .source_configuration import SourceConfigurationModel
from django.db.models.functions import Lower
from django.db.models import Q


class StorageConfigurationModel(BaseModel):
    id = models.UUIDField(
        primary_key=True, default=uuid.uuid4, editable=False, db_column="columnid")
    tableconfiguratons = models.ForeignKey(
        SourceConfigurationModel, on_delete=models.PROTECT, null=True, db_column="configurationid", related_name="tableconfiguratons")
    tablename = models.CharField(
        max_length=30, db_column="tablename")
    audittablename = models.CharField(
        max_length=50, db_column="audittablename", null=True, blank=True)
    nodename = models.CharField(
        max_length=20, null=True, blank=True, db_column="nodename")
    canwrite = models.BooleanField(
        default=False, db_column="canwrite")
    canupdate = models.BooleanField(
        default=False, db_column="canupdate")
    candelete = models.BooleanField(
        default=False, db_column="candelete")
    canread = models.BooleanField(
        default=False, db_column="canread")
    parent = models.ForeignKey(
        'self',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='children',
        db_column="parentid"
    )

    class Meta:
        db_table = 'storage_configuration'
        constraints = [
            models.UniqueConstraint(
                Lower('tablename'),
                name='unique_lower_tablename'
            ),
            models.UniqueConstraint(
                Lower('audittablename'),
                condition=~Q(audittablename='') & ~Q(
                    audittablename__isnull=True),
                name='unique_lower_audittablename'
            )
        ]
