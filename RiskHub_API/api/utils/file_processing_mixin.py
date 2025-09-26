
import uuid
import shutil
from pathlib import Path
from django.conf import settings
from ..utils.universal_file_reader import read_file


class FileProcessingMixin:
    def setup_directories(self):
        trusted_dir = Path(settings.TRUSTED_UPLOAD_DIR).resolve()
        processed_dir = Path(settings.PROCESSED_UPLOAD_DIR).resolve()
        trusted_dir.mkdir(parents=True, exist_ok=True)
        processed_dir.mkdir(parents=True, exist_ok=True)
        return trusted_dir, processed_dir

    def copy_file_to_trusted_location(self, source_path, trusted_dir):
        source_path = Path(source_path).expanduser().resolve()

        if not source_path.exists() or not source_path.is_file():
            raise FileNotFoundError("Source file not found.")

        stem = source_path.stem
        ext = source_path.suffix
        uid = str(uuid.uuid4())[:8]
        renamed_filename = f"{stem}_{uid}{ext}"

        temp_path = trusted_dir / renamed_filename
        final_path = Path(settings.PROCESSED_UPLOAD_DIR) / renamed_filename

        shutil.copy(source_path, temp_path)
        return temp_path, final_path, source_path.name

    def read_file_from_temp(self, temp_path, filters, options):
        with open(temp_path, "rb") as f:
            return read_file(
                file_obj=f,
                file_type_extension=options.get("file_type_extension"),
                filters=filters,
                sheet_name=options.get("sheet_name"),
                named_range=options.get("named_range"),
                header=options.get("header", True),
                skip_blank_rows=options.get("skip_blank_rows", True),
                delimiter=options.get("delimiter", ","),
                quoting=options.get("quoting", 0),
            )
