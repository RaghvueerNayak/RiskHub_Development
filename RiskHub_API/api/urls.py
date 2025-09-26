from django.urls import include, path
from rest_framework import routers
from .views import SourceViewSet, SourceConfigurationViewSet, ColumNodeViewSet, IngestDataSourceAPIView, DataSourceExportAPIView
from .views import (StorageConfigurationViewSet, FilePreviewAPIView,
                    CreatePhysicalTableAPIView, DBSchemaInspectionViewSet,
                    APIDataPreviewView, DBMetadataView, DBColumnsView,
                    FileViewAPIView, LookupViewSet, AppModuleViewSet,
                    AppIconViewSet, UserConfigViewSet, CardViewSet)
from django.urls import path


router = routers.DefaultRouter()
router.register(r'masters', SourceViewSet)
router.register(r'source_configurations', SourceConfigurationViewSet)
router.register(r'columns-nodes', ColumNodeViewSet)
router.register(r'storage-configurations', StorageConfigurationViewSet)
# need to revamp
router.register(r'lookups', LookupViewSet)
router.register(r'modules', AppModuleViewSet)
router.register(r'icons', AppIconViewSet)
router.register(r'userconfigs', UserConfigViewSet)
router.register(r'cards', CardViewSet)
# -----

router.register(r'dbschema-inspect', DBSchemaInspectionViewSet,
                basename='schema-inspect')


urlpatterns = [
    path('', include(router.urls)),
    path('preview-columns/', FilePreviewAPIView.as_view(), name='preview-columns'),
    path("create-tables/<uuid:data_source_id>/",
         CreatePhysicalTableAPIView.as_view(), name="create-physical-tables"),
    path('preview-api-data/', APIDataPreviewView.as_view(), name='preview-api-data'),
    path('preview-db/', DBMetadataView.as_view(), name='preview-db'),
    path("db-columns/", DBColumnsView.as_view(), name="db-columns"),
    path('file-data/', FileViewAPIView.as_view(), name='file-api-data'),
    path('ingest/<uuid:source_id>/',
         IngestDataSourceAPIView.as_view(), name='ingest-data-source'),
    path('data-source-export/<uuid:source_id>/',
         DataSourceExportAPIView.as_view(), name='data-source-export'),
]
