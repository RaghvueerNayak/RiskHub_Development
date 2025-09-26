from django.db import models
from .layout import Layout
from .app_master import AppMaster
from datetime import datetime

# Create your models here.
class AppModule(models.Model):
    module_id = models.BigAutoField(primary_key=True)
    app_id = models.ForeignKey(AppMaster, on_delete=models.CASCADE, related_name='app_modules', db_column='app_id')
    module_name = models.CharField(max_length=255)
    user_friendly_name = models.CharField(max_length=255)
    module_type=models.IntegerField()
    screen_title = models.CharField(max_length=255)
    screen_title_icon = models.CharField(max_length=255, null=True)
    screen_sequence = models.IntegerField(null=True)
    screen_subtitle = models.CharField(max_length=255, null=True)
    supported_security = models.IntegerField(null=True)
    layout=models.JSONField(null=True,blank=True)
    enabled = models.BooleanField(default=False)
    created_by = models.CharField(max_length=255)
    created_on = models.DateTimeField(default=datetime.now)
    modified_by = models.CharField(max_length=255, null=True)
    modified_on = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table='app_module'
        constraints = [
            models.UniqueConstraint(fields=['app_id','module_name'], name='unique_app_module_name')
        ]

    def __str__(self):
        return self.module_name



# class ModuleContainer(models.Model):
#     container_id = models.BigAutoField(primary_key=True)
#     module_id = models.ForeignKey(AppModule, on_delete=models.CASCADE, related_name='containers', db_column='module_id')
#     container_title = models.CharField(max_length=255)
#     component_type = models.IntegerField()
#     height = models.IntegerField(null=True)
#     width = models.IntegerField(null=True)
#     breakpoint_desktop=models.IntegerField()
#     breakpoint_laptop = models.IntegerField()
#     enabled = models.BooleanField(default=False)
#     created_by = models.CharField(max_length=255)
#     created_on = models.DateTimeField(default=datetime.now)
#     modified_by = models.CharField(max_length=255, null=True)
#     modified_on = models.DateTimeField(null=True, blank=True)
#
#     class Meta:
#         db_table='module_container'
#
#
# class Component(models.Model):
#     component_id = models.BigAutoField(primary_key=True)
#     container_id = models.OneToOneField(ModuleContainer, on_delete=models.CASCADE, related_name='component', db_column='container_id')
#     component_title = models.CharField(max_length=255)
#     datasource_id = models.ForeignKey(Datasource, on_delete=models.CASCADE, related_name='component_datasources', db_column='datasource_id')
#
#     #Chart Properties
#     chart_type = models.IntegerField(null=True)
#     chart_title = models.CharField(max_length=255, null=True,blank=True)
#     x_axis_field=models.CharField(max_length=255,null=True,blank=True)
#     y_axis_field = models.CharField(max_length=255, null=True,blank=True)
#     x_axis_title = models.CharField(max_length=255, null=True,blank=True)
#     y_axis_title = models.CharField(max_length=255, null=True,blank=True)
#     offset_x = models.IntegerField(null=True)
#     offset_y = models.IntegerField(null=True)
#     compliant_style=models.CharField(max_length=100, null=True,blank=True)
#     start_angle = models.IntegerField(null=True)
#     end_angle = models.IntegerField(null=True)
#     can_switch = models.BooleanField(default=False, null=True)
#
#     # Card Properties
#     no_of_cards = models.IntegerField()
#
#     #Grid Properties
#     supports_paging=models.BooleanField(default=False,null=True)
#     supports_add=models.BooleanField(default=False,null=True)
#     supports_update=models.BooleanField(default=False,null=True)
#     supports_delete=models.BooleanField(default=False,null=True)
#     supports_view=models.BooleanField(default=False,null=True)
#     supports_search=models.BooleanField(default=False,null=True)
#     search_context=models.BooleanField(default=False,null=True)
#     supports_export=models.BooleanField(default=False,null=True)
#     supports_import=models.BooleanField(default=False,null=True)
#
#     #Style
#     padding_top=models.IntegerField(null=True)
#     padding_bottom = models.IntegerField(null=True)
#     padding_right= models.IntegerField(null=True)
#     padding_left = models.IntegerField(null=True)
#
#     enabled = models.BooleanField(default=False)
#     created_by = models.CharField(max_length=255)
#     created_on = models.DateTimeField(default=datetime.now)
#     modified_by = models.CharField(max_length=255, null=True)
#     modified_on = models.DateTimeField(null=True, blank=True)
#
#     class Meta:
#         db_table='component_details'
#
#     def __str__(self):
#         return self.component_title


