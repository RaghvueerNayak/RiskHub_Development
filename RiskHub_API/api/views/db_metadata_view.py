from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from ..utils.db_connector import DBConnector
from ..serializers.db_metadata_serializer import DBMetadataRequestSerializer
from drf_spectacular.utils import extend_schema
import logging

logger = logging.getLogger("db_metadata")


class DBMetadataView(APIView):
    @extend_schema(
        request=DBMetadataRequestSerializer,
        responses={200: dict},
        tags=["Database Metadata"],
        description="Connect to a database and fetch schemas, objects, or preview data."
    )
    def post(self, request):
        serializer = DBMetadataRequestSerializer(data=request.data)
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

                if not data.get("schema"):
                    return Response(
                        {"schemas": db.get_schemas()}, status=status.HTTP_200_OK
                    )

                if not data.get("object_name"):
                    return Response(
                        db.get_db_objects(data["schema"]), status=status.HTTP_200_OK
                    )

                object_details = db.fetch_object_details(
                    object_name=data["object_name"],
                    schema=data["schema"],
                    object_type=data.get("object_type", "table"),
                )
                return Response(object_details, status=status.HTTP_200_OK)

            except Exception as e:
                logger.exception("Metadata retrieval failed.")
                return Response(
                    {"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
