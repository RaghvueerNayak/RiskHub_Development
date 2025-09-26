import pytest
from django.urls import reverse
from rest_framework.test import APIClient
from unittest.mock import patch


@pytest.mark.django_db
def test_api_data_preview_rest_json():
    client = APIClient()
    url = reverse("preview-api-data")

    request_data = {
        "base_url": "https://mockapi.example.com",
        "auth_type": "none",
        "endpoint": "/data",
        "method": "GET",
        "headers": {},
        "params": {},
        "preview": True,
        "is_soap": False
    }

    mock_response_data = [
        {"id": 1, "name": "Alice"},
        {"id": 2, "name": "Bob"}
    ]

    with patch("api.utils.api_reader.APIConnector.fetch_rest_data", return_value=mock_response_data), \
            patch("api.utils.api_reader.APIConnector.extract_columns_and_preview") as mock_extract:

        mock_extract.return_value = {
            "columns": [
                {"column_name": "id", "data_type": "number"},
                {"column_name": "name", "data_type": "string"}
            ],
            "preview": mock_response_data
        }

        response = client.post(url, request_data, format="json")

        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "success"
        assert "columns" in data
        assert "preview" in data
        assert len(data["columns"]) == 2
        assert data["columns"][0]["column_name"] == "id"


@pytest.mark.django_db
def test_api_data_preview_csv_download():
    client = APIClient()
    url = reverse("preview-api-data")

    request_data = {
        "base_url": "https://mockapi.example.com",
        "auth_type": "none",
        "endpoint": "/data",
        "method": "GET",
        "headers": {},
        "params": {},
        "preview": False,
        "download_format": "csv",
        "is_soap": False
    }

    mock_response_data = [
        {"id": 1, "name": "Alice"},
        {"id": 2, "name": "Bob"}
    ]

    with patch("api.utils.api_reader.APIConnector.fetch_rest_data", return_value=mock_response_data):
        response = client.post(url, request_data, format="json")

        assert response.status_code == 200
        assert response.get("Content-Type") == "text/csv"
        assert "attachment; filename=" in response.get("Content-Disposition")
        content = response.content.decode("utf-8")
        assert "id,name" in content
        assert "Alice" in content
