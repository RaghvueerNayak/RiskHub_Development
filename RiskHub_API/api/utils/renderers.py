from rest_framework.renderers import JSONRenderer


class CommonJSONRenderer(JSONRenderer):
    def render(self, data, accepted_media_type=None, renderer_context=None):
        response = renderer_context.get('response', None)

        # Default success envelope
        formatted_response = {
            "success": True,
            "data": data,
            "error": None,
        }

        # Treat any non-2xx HTTP status as an error, not only DRF exceptions
        if response is not None and (getattr(response, 'exception', False) or (hasattr(response, 'status_code') and response.status_code >= 400)):
            # Normalize error payload into a consistent shape
            message = None
            code = getattr(response, 'status_code', None)

            # If DRF exception handler already formatted {"message": ..., "code": ...}
            if isinstance(data, dict):
                message = data.get("message") or data.get("detail") or data.get("error")
                # Prefer explicit code if provided by handler
                code = data.get("code", code)

            # Fallbacks
            if not message:
                # When data is a list of errors or a string, stringify it
                try:
                    message = str(data)
                except Exception:
                    message = "An error occurred."

            formatted_response = {
                "success": False,
                "data": None,
                "error": {
                    "message": message,
                    "code": code,
                },
            }

        return super().render(formatted_response, accepted_media_type, renderer_context)
