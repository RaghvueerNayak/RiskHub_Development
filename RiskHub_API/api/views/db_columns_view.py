from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from ..utils.db_connector import DBConnector
from ..serializers.db_column_request_serializer import DBColumnRequestSerializer
from drf_spectacular.utils import extend_schema, OpenApiResponse
import logging

logger = logging.getLogger("db_metadata")


class DBColumnsView(APIView):
    @extend_schema(
        request=DBColumnRequestSerializer,
        responses={
            200: OpenApiResponse(
                description="Returns column metadata and optionally preview data."
            ),
            400: OpenApiResponse(description="Validation error"),
            500: OpenApiResponse(description="Database connection or query error"),
        },
        tags=["Database Metadata"],
        description="Fetch column metadata (name, type, size, nullable) and optionally preview data from a table/view/procedure.",
    )
    def post(self, request):
        serializer = DBColumnRequestSerializer(data=request.data)
        if serializer.is_valid():
            data = serializer.validated_data
            try:
                db = DBConnector(
                    db_type=data["db_type"],
                    host=data["host"],
                    port=data["port"],
                    dbname=data["dbname"],
                    user=data["user"],
                    password=data["password"],
                    service_name=data.get("service_name"),
                    dsn=data.get("dsn"),
                )

                result = db.fetch_object_details(
                    object_name=data["object_name"],
                    schema=data["schema"],
                    object_type=data.get("object_type", "table"),
                    preview=data.get("preview", True)
                )

                return Response(result, status=status.HTTP_200_OK)

            except Exception as e:
                logger.exception(
                    "Failed to fetch column metadata and preview.")
                return Response(
                    {"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
