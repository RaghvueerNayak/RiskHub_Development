import time
import uuid
import shutil
from pathlib import Path
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from ..serializers.file_preview_serializer import FilePreviewSerializer
from ..utils.file_processing_mixin import FileProcessingMixin
from ..utils.read_columns import extract_columns_and_types
from drf_spectacular.utils import extend_schema, OpenApiResponse
import logging

logger = logging.getLogger("file_preview")


class FilePreviewAPIView(APIView, FileProcessingMixin):

    @extend_schema(
        request=FilePreviewSerializer,
        responses={
            200: OpenApiResponse(description="Preview data", examples=[...]),
            400: OpenApiResponse(description="Invalid input or processing error")
        }
    )
    def post(self, request):
        start_time = time.monotonic()
        serializer = FilePreviewSerializer(
            data=request.data, context={'request': request})

        if serializer.is_valid():
            try:
                uploaded_file = request.FILES.get('file')
                raw_path = serializer.validated_data.get('path')

                if not uploaded_file and not raw_path:
                    logger.warning("No file or path provided")
                    return Response({"status": "error", "message": "No file or path provided."}, status=400)

                logger.info(
                    f"Processing file preview for path: {raw_path or uploaded_file.name}")

                # Setup trusted directories
                trusted_dir, processed_dir = self.setup_directories()

                # Save the file
                if uploaded_file:
                    original_filename = uploaded_file.name
                    stem = Path(original_filename).stem
                    ext = Path(original_filename).suffix
                    uid = str(uuid.uuid4())[:8]
                    renamed_filename = f"{stem}_{uid}{ext}"

                    temp_path = trusted_dir / renamed_filename
                    final_path = processed_dir / renamed_filename

                    with open(temp_path, 'wb+') as dest:
                        for chunk in uploaded_file.chunks():
                            dest.write(chunk)
                else:
                    temp_path, final_path, original_filename = self.copy_file_to_trusted_location(
                        raw_path, trusted_dir)

                logger.info(f"Saved file to temp: {temp_path}")

                # Read and process
                df = self.read_file_from_temp(
                    temp_path, None, serializer.validated_data)
                logger.info(f"Read dataframe with shape {df.shape}")

                columns_info = extract_columns_and_types(df)
                preview_data = df.head(5).to_dict(orient="records")

                shutil.move(str(temp_path), str(final_path))
                logger.info(f"Moved file to processed folder: {final_path}")

                duration = time.monotonic() - start_time
                logger.info(f"File preview completed in {duration:.2f}s")

                return Response({
                    "status": "success",
                    "original_filename": original_filename,
                    "copied_to": str(final_path),
                    "columns": columns_info,
                    "preview": preview_data,
                    "duration_secs": round(duration, 2)
                }, status=200)

            except Exception as e:
                if 'temp_path' in locals() and temp_path.exists():
                    temp_path.unlink(missing_ok=True)
                logger.exception("Error during file preview")
                return Response({"status": "error", "message": str(e)}, status=400)

        logger.warning(f"Validation error: {serializer.errors}")
        return Response(serializer.errors, status=400)
