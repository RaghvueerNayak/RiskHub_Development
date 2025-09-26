from rest_framework import serializers
from ..utils.case_insensitive_choice_field import CaseInsensitiveChoiceField


class APIDataPreviewSerializer(serializers.Serializer):
    base_url = serializers.URLField()
    endpoint = serializers.CharField()
    method = serializers.ChoiceField(choices=["GET", "POST"], default="GET")
    auth_type = CaseInsensitiveChoiceField(
        choices=["none", "basic", "bearer", "jwt", "mtls", "api-key"],
        default="none",
        help_text="Auth method. For API key auth, use 'api-key'."
    )
    username = serializers.CharField(required=False, allow_blank=True)
    password = serializers.CharField(required=False, allow_blank=True)
    token = serializers.CharField(
        required=False, allow_blank=True,
        help_text="Token/secret. For 'api-key', this holds the key value."
    )
    # API-Key options (optional):
    # token/api_key/key carries the secret; name+in control placement
    api_key_name = serializers.CharField(
        required=False, allow_blank=True,
        help_text="API key name. Defaults to 'X-API-Key' for header or use 'access_key' for Marketstack when placed in query. Only used when auth_type='api-key'."
    )
    api_key_in = CaseInsensitiveChoiceField(
        choices=["header", "query"], required=False,
        help_text="Where to place the API key (header or query). Only used when auth_type='api-key'."
    )
    headers = serializers.JSONField(required=False)
    params = serializers.JSONField(required=False)
    body = serializers.JSONField(required=False)
    is_soap = serializers.BooleanField(default=False)
    soap_action = serializers.CharField(required=False, allow_blank=True)
    soap_body = serializers.CharField(required=False, allow_blank=True)
    cert_file_path = serializers.CharField(required=False, allow_blank=True)
    key_file_path = serializers.CharField(required=False, allow_blank=True)
    preview = serializers.BooleanField(default=True)  # ✅ new flag
    download_format = serializers.ChoiceField(
        choices=["none", "csv", "excel"], default="none"
    )
    # Optional: extract root path from JSON response before normalization
    data_key = serializers.CharField(required=False, allow_blank=True)
    # Optional: include raw API response in output for UI preview
    return_raw = serializers.BooleanField(required=False, default=False)
