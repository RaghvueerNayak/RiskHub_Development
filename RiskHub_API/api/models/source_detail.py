from django.db import models
from .base_model import BaseModel
from .source_master import SourceMasterModel


class SourceDetailModel(BaseModel):
    did = models.AutoField(
        primary_key=True, editable=False, db_column="did")
    name = models.CharField(max_length=100, db_column="dname")
    master = models.ForeignKey(
        SourceMasterModel, on_delete=models.PROTECT, db_column="masterid", related_name="details")

    class Meta:
        db_table = 'source_detail'
