from drf_spectacular.utils import extend_schema, OpenApiParameter, OpenApiResponse, OpenApiExample
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from ..utils.api_reader import APIConnector
from ..serializers.api_data_preview_serializer import APIDataPreviewSerializer
from ..utils.file_exporter import generate_file_response
from ..utils.json_path import extract_by_path
import logging
import pandas as pd

logger = logging.getLogger("api_preview")


class APIDataPreviewView(APIView):

    @extend_schema(
        request=APIDataPreviewSerializer,
        responses={
            200: OpenApiExample(
                'Success Response',
                value={
                    "status": "success",
                    "columns": [
                        {"column_name": "id", "data_type": "integer"},
                        {"column_name": "name", "data_type": "string"}
                    ],
                    "preview": [
                        {"id": 1, "name": "Alice"},
                        {"id": 2, "name": "Bob"}
                    ]
                },
                response_only=True,
                status_codes=["200"]
            )
        },
        examples=[
            OpenApiExample(
                'REST API with Bearer Token',
                value={
                    "base_url": "https://api.example.com",
                    "endpoint": "/users",
                    "auth_type": "bearer",
                    "token": "your-jwt-token-here",
                    "method": "GET",
                    "preview": True,
                    "download_format": "none"
                },
                request_only=True
            ),
            OpenApiExample(
                'REST API with API-Key in query (Marketstack)',
                value={
                    "base_url": "https://api.marketstack.com",
                    "endpoint": "/v1/eod?symbols=AAPL",
                    "auth_type": "api-key",
                    "token": "<your-access-key>",
                    "api_key_in": "query",
                    "api_key_name": "access_key",
                    "method": "GET",
                    "preview": True,
                    "download_format": "none"
                },
                request_only=True
            ),
            OpenApiExample(
                'SOAP API with XML Body',
                value={
                    "base_url": "https://soap.example.com",
                    "endpoint": "/soap-endpoint",
                    "auth_type": "basic",
                    "username": "user1",
                    "password": "pass123",
                    "is_soap": True,
                    "soap_action": "GetUserInfo",
                    "soap_body": "<soapenv:Envelope>...</soapenv:Envelope>",
                    "preview": True
                },
                request_only=True
            )
        ]
    )
    def post(self, request):
        serializer = APIDataPreviewSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data
        logger.info(
            f"Received request for data preview from: {data.get('base_url')}")

        try:
            connector = self._initialize_connector(data)
            response_data = self._fetch_data(connector, data)
            original_response = response_data

            # Optional path extraction for nested JSON arrays/objects
            data_key = data.get("data_key")
            if data_key:
                response_data = extract_by_path(original_response, data_key)

            preview_mode = data.get("preview", True)
            result = connector.extract_columns_and_preview(
                response_data, preview=preview_mode)

            download_format = data.get("download_format", "none").lower()
            if download_format in ["csv", "excel"] and not preview_mode:
                df = pd.json_normalize(response_data)
                return generate_file_response(df, format_type=download_format)

            response_payload = {
                "status": "success",
                "columns": result["columns"],
                "preview": result["preview"]
            }
            if data.get("return_raw"):
                response_payload["raw_response"] = original_response
                # Provide the extracted portion separately for UI rendering when data_key is used
                if data.get("data_key"):
                    response_payload["extracted_response"] = response_data

            return Response(response_payload, status=status.HTTP_200_OK)

        except Exception as e:
            logger.exception("Error during API preview")
            return Response({"status": "error", "message": str(e)}, status=status.HTTP_400_BAD_REQUEST)

    def _initialize_connector(self, data):
        return APIConnector(
            base_url=data["base_url"],
            auth_type=data.get("auth_type"),
            auth_details={
                "username": data.get("username"),
                "password": data.get("password"),
                "token": data.get("token"),
                # API-Key extras (optional)
                "api_key_name": data.get("api_key_name"),
                "api_key_in": data.get("api_key_in")
            },
            cert_files=self._get_cert_files(data)
        )

    def _get_cert_files(self, data):
        if data.get("auth_type") == "mtls":
            return data.get("cert_file_path"), data.get("key_file_path")
        return None

    def _fetch_data(self, connector, data):
        if data.get("is_soap"):
            return connector.fetch_soap_data(
                endpoint=data["endpoint"],
                soap_action=data.get("soap_action"),
                xml_body=data.get("soap_body")
            )
        return connector.fetch_rest_data(
            endpoint=data["endpoint"],
            method=data.get("method", "GET"),
            params=data.get("params"),
            data=data.get("body"),
            headers=data.get("headers")
        )

    # path extraction moved to shared util (utils/json_path.py)
