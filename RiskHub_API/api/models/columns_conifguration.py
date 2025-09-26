import uuid
from django.db import models
from .base_model import BaseModel
from .source_configuration import SourceConfigurationModel


class ColumnsConfigurationModel(BaseModel):
    id = models.UUIDField(
        primary_key=True, default=uuid.uuid4, editable=False, db_column="columnid")
    columns = models.ForeignKey(
        SourceConfigurationModel, on_delete=models.PROTECT, null=True, db_column="configurationid", related_name="columns")
    columnname = models.CharField(max_length=30, db_column="columnname")
    displayname = models.CharField(max_length=30, db_column="displayname")
    coldatatype = models.CharField(max_length=30, db_column="coldatatype")
    colsize = models.DecimalField(
        max_digits=10, decimal_places=1, null=True, blank=True, db_column="colsize")
    format = models.CharField(max_length=30, null=True,
                              blank=True, db_column="format")
    isprimarycol = models.BooleanField(default=False, db_column="isprimarycol")
    isuniquecol = models.BooleanField(default=False, db_column="isuniquecol")
    isnullablecol = models.BooleanField(
        default=False, db_column="isnullablecol")
    isvisible = models.BooleanField(
        default=False, db_column="isvisible")
    defaultvalue = models.CharField(
        max_length=200, null=True, blank=True, db_column="defaultvalue")
    helptext = models.CharField(
        max_length=200, null=True, blank=True, db_column="helptext")
    ordercol = models.PositiveIntegerField(db_column="ordercol")
    computationcol = models.CharField(
        max_length=2000, null=True, blank=True, db_column="computationcol")
    aggcol = models.CharField(
        max_length=2000, null=True, blank=True, db_column="aggcol")
    validationcol = models.CharField(
        max_length=2000, null=True, blank=True, db_column="validationcol")
    nodename = models.CharField(
        max_length=20, null=True, blank=True, db_column="nodename")
    isaddoncolumn = models.BooleanField(
        default=False, db_column="isaddoncolumn")
    filter = models.CharField(
        max_length=500, null=True, blank=True, db_column="filter")
    parent = models.ForeignKey(
        'self',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='children',
        db_column="parentid"
    )

    class Meta:
        db_table = 'columns_configuration'
