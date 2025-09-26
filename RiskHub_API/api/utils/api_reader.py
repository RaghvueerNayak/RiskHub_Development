import requests
import logging
import pandas as pd
from .read_columns import extract_columns_and_types
from requests.auth import HTTPBasicAuth

logger = logging.getLogger("api_preview")


class APIConnector:
    def __init__(self, base_url, auth_type="none", auth_details=None, cert_files=None):
        self.base_url = base_url.rstrip("/")
        self.auth_type = auth_type
        self.auth_details = auth_details or {}
        self.cert_files = cert_files
        logger.debug(
            f"Initialized APIConnector with base_url={base_url}, auth_type={auth_type}")

    def _build_auth(self):
        if self.auth_type == "basic":
            return HTTPBasicAuth(
                self.auth_details.get("username"),
                self.auth_details.get("password")
            )
        elif self.auth_type in ["bearer", "jwt"]:
            token = self.auth_details.get("token")
            return {"Authorization": f"Bearer {token}"}
        # For API-Key, header/query handling is applied in fetch_rest_data
        return None

    def fetch_rest_data(self, endpoint, method="GET", params=None, data=None, headers=None, timeout=30):
        url = f"{self.base_url}/{endpoint.lstrip('/')}"
        auth = self._build_auth()
        req_headers = headers or {}
        req_params = params.copy() if isinstance(params, dict) else (params or None)

        if isinstance(auth, dict):
            req_headers.update(auth)

        # Handle API-Key auth: support header or query param placement
        if (self.auth_type or "").lower() in ["api-key", "api_key", "apikey"]:
            api_key_value = (
                self.auth_details.get("api_key")
                or self.auth_details.get("key")
                or self.auth_details.get("token")
            )
            api_key_name = (
                self.auth_details.get("api_key_name")
                or self.auth_details.get("key_name")
                or "X-API-Key"
            )
            api_key_location = (
                (self.auth_details.get("api_key_in") or self.auth_details.get("in") or "header").lower()
            )

            if api_key_value:
                if api_key_location == "query":
                    # Merge into query params
                    if req_params is None:
                        req_params = {api_key_name: api_key_value}
                    elif isinstance(req_params, dict):
                        req_params[api_key_name] = api_key_value
                    else:
                        # If params is not a dict (rare), fall back to header
                        req_headers[api_key_name] = api_key_value
                else:
                    # Default to header placement
                    req_headers[api_key_name] = api_key_value

        logger.info(f"Making REST {method} request to {url}")
        response = requests.request(
            method=method,
            url=url,
            params=req_params,
            json=data,
            headers=req_headers,
            auth=auth if isinstance(auth, HTTPBasicAuth) else None,
            cert=self.cert_files,
            timeout=timeout
        )

        logger.debug(
            f"Response Code: {response.status_code}, Content: {response.text[:500]}")

        if not response.ok:
            try:
                error_message = response.json()
            except Exception:
                error_message = response.text
            logger.error(f"REST API Error: {error_message}")
            response.raise_for_status()

        return response.json()

    def fetch_soap_data(self, endpoint, soap_action, xml_body):
        url = f"{self.base_url}/{endpoint.lstrip('/')}"
        headers = {
            "Content-Type": "text/xml; charset=utf-8",
            "SOAPAction": soap_action
        }
        logger.info(f"Making SOAP request to {url}")
        response = requests.post(
            url,
            data=xml_body,
            headers=headers,
            cert=self.cert_files,
            timeout=30
        )
        logger.debug(
            f"SOAP Response Code: {response.status_code}, Content: {response.text[:500]}")

        if not response.ok:
            logger.error(f"SOAP API Error: {response.text}")
            response.raise_for_status()

        return response.text

    def extract_columns_and_preview(self, raw_data, preview=True, preview_count=5):
        '''
        if isinstance(raw_data, str):
            return {
                "columns": [{
                    "columnname": "response",
                    "data_type": "string",
                    "size": len(raw_data),
                    "is_nullable": False
                }],
                "preview": [{"response": raw_data}]
            }
        '''

        if not raw_data:
            return {"columns": [], "preview": []}

        if isinstance(raw_data, dict):
            # Auto-unpack common record arrays if present
            for key in ["data", "items", "results", "records"]:
                if isinstance(raw_data.get(key), list):
                    raw_data = raw_data.get(key)
                    break
            else:
                raw_data = [raw_data]

        df = pd.json_normalize(raw_data, sep=".")
        logger.info(f"Normalized data shape: {df.shape}")

        columns_info = extract_columns_and_types(df)

        df = df.head(preview_count) if preview else df
        df = df.where(pd.notnull(df), None)

        return {
            "columns": columns_info,
            "preview": df.to_dict(orient="records")
        }
