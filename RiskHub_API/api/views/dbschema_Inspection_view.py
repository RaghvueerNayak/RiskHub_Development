from rest_framework import viewsets
from rest_framework.response import Response
from rest_framework import status
from rest_framework.decorators import action
from ..utils.tables_reader import list_tables_and_views_in_schema
from drf_spectacular.utils import extend_schema, OpenApiParameter, OpenApiTypes


class DBSchemaInspectionViewSet(viewsets.ViewSet):
    """
    Returns a list of all tables and views in the given schema.
    """
    @extend_schema(
        methods=["GET"],
        parameters=[
            OpenApiParameter(
                name="schema",
                type=OpenApiTypes.STR,
                location=OpenApiParameter.QUERY,
                required=False,
                description="Name of the schema to inspect (default: public)"
            )
        ],
        responses={200: None}
    )
    @action(detail=False, methods=["get"])
    def list_objects(self, request):
        schema = request.query_params.get("schema", "public")

        try:
            objects = list_tables_and_views_in_schema(schema)
            return Response({"schema": schema, "objects": objects}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
