from drf_spectacular.utils import extend_schema, OpenApiParameter, OpenApiResponse
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.db.models.functions import Lower
from ..models import (
    SourceConfigurationModel,
    ColumnsConfigurationModel,
    StorageConfigurationModel
)
from ..utils import sync_physical_and_audit_tables

SQL_TYPE_MAPPING = {
    "string": "VARCHAR",
    "integer": "INTEGER",
    "float": "FLOAT",
    "number": "NUMERIC",
    "boolean": "BOOLEAN",
    "datetime": "TIMESTAMP",
    "text": "TEXT",
    "json": "JSONB"
}

SCHEMA_NAME = "usercustom"


class CreatePhysicalTableAPIView(APIView):

    @extend_schema(
        description="Create or update physical and audit tables in the 'usercustom' schema based on the data source ID.",
        parameters=[
            OpenApiParameter(
                name="data_source_id",
                type={"type": "string", "format": "uuid"},
                location=OpenApiParameter.PATH,
                required=True,
                description="UUID of the SourceConfigurationModel"
            )
        ],
        responses={
            201: OpenApiResponse(description="Tables created or updated successfully."),
            400: OpenApiResponse(description="Bad Request (e.g., missing configuration)."),
            404: OpenApiResponse(description="Data source ID not found."),
            500: OpenApiResponse(description="Server error during table creation.")
        }
    )
    def post(self, request, data_source_id):
        try:
            source_config = SourceConfigurationModel.objects.get(
                id=data_source_id)
            sync_physical_and_audit_tables(source_config)
            return Response({
                "status": "success",
                "message": "Table creation and update completed."
            }, status=status.HTTP_201_CREATED)

        except SourceConfigurationModel.DoesNotExist:
            return Response({"error": "Invalid data_source_id"}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
