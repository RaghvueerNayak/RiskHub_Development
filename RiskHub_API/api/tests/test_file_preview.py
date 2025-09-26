import os
import shutil
import pytest
from pathlib import Path
from django.conf import settings
from django.urls import reverse
from rest_framework.test import APIClient


@pytest.mark.django_db
def test_file_preview_and_move(tmp_path):
    client = APIClient()
    url = reverse("preview-columns")

    # Path to the original test Excel file (in your test testfiles folder)
    original_file = Path(__file__).parent / "testfiles" / "sample.xlsx"
    print("Orginal File ", original_file.absolute())
    assert original_file.exists(), "sample.xlsx is missing in tests/testfiles/"

    # Copy to simulate source file from user's system
    test_source_path = tmp_path / "sample_test.xlsx"
    shutil.copy(original_file, test_source_path)

    # Clean trusted & processed folders before test
    trusted_dir = Path(settings.TRUSTED_UPLOAD_DIR)
    processed_dir = Path(settings.PROCESSED_UPLOAD_DIR)
    trusted_dir.mkdir(parents=True, exist_ok=True)
    processed_dir.mkdir(parents=True, exist_ok=True)

    for f in trusted_dir.glob("*"):
        f.unlink()
    for f in processed_dir.glob("*"):
        f.unlink()

    # Prepare payload
    payload = {
        "path": str(test_source_path),
        "file_type": "xlsx",
        "sheet_name": "Sheet1",
        "header": True,
        "skip_blank_rows": True
    }

    # Call the API
    response = client.post(url, payload, format="json")

    # 🔍 Print response for debug
    print("API Response:")
    print(response.data)

    # Validate status and structure
    assert response.status_code == 200, f"Unexpected error: {response.content}"
    assert response.data["status"] == "success"

    assert "columns" in response.data
    assert isinstance(response.data["columns"], list)

    assert "preview" in response.data
    assert isinstance(response.data["preview"], list)

    assert "copied_to" in response.data
    final_path = Path(response.data["copied_to"])
    assert final_path.exists()
    assert str(final_path).startswith(str(processed_dir.resolve()))


@pytest.mark.django_db
def test_json_file_preview(tmp_path):
    client = APIClient()
    url = reverse("preview-columns")

    # Locate your test asset
    original_file = Path(__file__).parent / "testfiles" / "sample.json"
    assert original_file.exists(), "sample.json is missing"

    # Copy to temp to simulate source
    test_source_path = tmp_path / "test_sample.json"
    shutil.copy(original_file, test_source_path)

    payload = {
        "path": str(test_source_path),
        "file_type": "json"
    }

    response = client.post(url, payload, format="json")

    # ✅ Debug output
    print("JSON Preview Response:", response.data)

    assert response.status_code == 200
    assert response.data["status"] == "success"
    assert "columns" in response.data
    assert isinstance(response.data["columns"], list)
    assert len(response.data["columns"]) == 5

    assert "preview" in response.data
    assert isinstance(response.data["preview"], list)
    assert response.data["preview"][0]["firstName"] == "John"
