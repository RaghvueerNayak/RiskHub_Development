import uuid
from django.db import models
from .base_model import BaseModel
from .source_configuration import SourceConfigurationModel


class SourceConfigurationDetailsModel(BaseModel):
    id = models.UUIDField(
        primary_key=True, default=uuid.uuid4, editable=False, db_column="sourcedetailid")
    configurationdetails = models.ForeignKey(
        SourceConfigurationModel, on_delete=models.PROTECT, db_column="configurationid", related_name="configurationdetails")
    configurationname = models.CharField(max_length=30,
                                         null=False, blank=False, db_column="configurationname")
    configurationvalue = models.CharField(max_length=200,
                                          null=False, blank=False, db_column="configurationvalue")

    class Meta:
        db_table = 'source_configuration_details'
