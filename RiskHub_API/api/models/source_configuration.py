import uuid
from django.db import models
from .base_model import BaseModel
from .source_detail import SourceMasterModel, SourceDetailModel


class SourceConfigurationModel(BaseModel):
    id = models.UUIDField(
        primary_key=True, default=uuid.uuid4, editable=False, db_column="sourceid")
    name = models.CharField(max_length=30, unique=True,
                            null=False, blank=False, db_column="sourcename")
    sourcedetails = models.ForeignKey(
        SourceDetailModel, on_delete=models.PROTECT, db_column="sourcedetailtypeid", related_name="sourcedetailstype")
    note = models.TextField(null=True, blank=True, db_column="note")

    class Meta:
        db_table = 'source_configuration'
