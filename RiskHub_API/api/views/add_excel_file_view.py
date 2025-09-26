# add_excel_file_view.py
from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.conf import settings
import os

# @api_view(['POST'])
# def upload_excel_file(request):
#     excel_file = request.FILES.get('file')
#
#     if not excel_file:
#         return Response({"error": "No file uploaded"}, status=400)
#
#     try:
#         base_path = settings.EXCEL_FILES_BASE_PATH
#         os.makedirs(base_path, exist_ok=True)  # Ensure folder exists
#
#         save_path = os.path.join(base_path, excel_file.name)
#
#         with open(save_path, 'wb+') as destination:
#             for chunk in excel_file.chunks():
#                 destination.write(chunk)
#
#         return Response({"message": f"{excel_file.name} added successfully"})
#
#     except Exception as e:
#         return Response({"error": str(e)}, status=500)

@api_view(['POST'])
def upload_excel_file(request):
    excel_file = request.FILES.get('file')

    if not excel_file:
        return Response({"error": "No file uploaded"}, status=400)

    try:
        base_path = settings.EXCEL_FILES_BASE_PATH
        os.makedirs(base_path, exist_ok=True)  # Ensure folder exists

        save_path = os.path.join(base_path, excel_file.name)

        with open(save_path, 'wb+') as destination:
            for chunk in excel_file.chunks():
                destination.write(chunk)

        # ✅ Return full file path
        return Response({
            "message": f"{excel_file.name} added successfully",
            "file_path": save_path  # 👈 full absolute path
        })

    except Exception as e:
        return Response({"error": str(e)}, status=500)
