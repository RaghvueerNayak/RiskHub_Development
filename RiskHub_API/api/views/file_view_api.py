from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from drf_spectacular.utils import extend_schema, OpenApiResponse
from ..serializers.file_preview_serializer import FilePreviewSerializer
from ..utils.file_processing_mixin import FileProcessingMixin
from ..utils.universal_file_reader import extract_columns_and_types
from ..utils.advanced_filter_utils import evaluate_expression
import shutil
import logging

logger = logging.getLogger("file_view_api")


class FileViewAPIView(APIView, FileProcessingMixin):

    @extend_schema(
        request=FilePreviewSerializer,
        responses={
            200: OpenApiResponse(description="Filtered file data"),
            400: OpenApiResponse(description="Bad request")
        }
    )
    def post(self, request):
        serializer = FilePreviewSerializer(data=request.data)
        if serializer.is_valid():
            try:
                raw_path = serializer.validated_data.get('path')
                if not raw_path:
                    return Response({"status": "error", "message": "Path is required."}, status=400)

                trusted_dir, processed_dir = self.setup_directories()
                temp_path, final_path, original_filename = self.copy_file_to_trusted_location(
                    raw_path, trusted_dir)
                filters = serializer.validated_data.get("filters", {})
                df = self.read_file_from_temp(
                    temp_path, filters, serializer.validated_data)

                # ✅ Select Columns
                selected_columns = serializer.validated_data.get("columns")
                if selected_columns:
                    missing = set(selected_columns) - set(df.columns)
                    if missing:
                        return Response({"status": "error", "message": f"Columns not found: {missing}"}, status=400)
                    df = df[selected_columns]

                # ✅ Pagination
                page = serializer.validated_data.get("page", 1)
                page_size = serializer.validated_data.get("page_size", 100)
                start = (page - 1) * page_size
                end = start + page_size

                data_page = df.iloc[start:end].to_dict(orient="records")
                total = len(df)

                columns_info = extract_columns_and_types(df)
                shutil.move(str(temp_path), str(final_path))

                return Response({
                    "status": "success",
                    "original_filename": original_filename,
                    "copied_to": str(final_path),
                    "columns": columns_info,
                    "total_records": total,
                    "page": page,
                    "page_size": page_size,
                    "data": data_page
                }, status=200)

            except Exception as e:
                if 'temp_path' in locals() and temp_path.exists():
                    temp_path.unlink(missing_ok=True)
                return Response({"status": "error", "message": str(e)}, status=400)

        return Response(serializer.errors, status=400)
