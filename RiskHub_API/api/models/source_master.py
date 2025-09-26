from django.db import models
from .base_model import BaseModel


class SourceMasterModel(BaseModel):
    id = models.AutoField(
        primary_key=True, editable=False, db_column="id")
    name = models.CharField(max_length=100, db_column="name")

    class Meta:
        db_table = 'source_master'
