from io import BytesIO
from django.http import HttpResponse
from django.utils import timezone


def generate_file_response(df, format_type="csv"):

    output = BytesIO()
    filename = f"api_export_{timezone.now().strftime('%Y%m%d_%H%M%S')}"

    if format_type == "csv":
        df.to_csv(output, index=False)
        content_type = "text/csv"
        ext = "csv"
    else:
        df.to_excel(output, index=False, engine="openpyxl")
        content_type = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        ext = "xlsx"

    output.seek(0)
    response = HttpResponse(output, content_type=content_type)
    response["Content-Disposition"] = f"attachment; filename={filename}.{ext}"
    return response
