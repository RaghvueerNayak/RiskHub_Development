from rest_framework import viewsets,status
from ..serializers import AppIconSerializer
from ..models import AppIcons
from django.db import transaction
from rest_framework.response import Response
import logging

# Configure logging
logger = logging.getLogger(__name__)

# Create your views here.
class AppIconViewSet(viewsets.ModelViewSet):
    queryset = AppIcons.objects.all()
    serializer_class = AppIconSerializer

    def create(self, request, *args, **kwargs):
        with transaction.atomic():
            try:
                serializer = self.get_serializer(data=request.data)
                serializer.is_valid(raise_exception=True)
                self.perform_create(serializer)
                logger.info("Application Icon record created successfully.")
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            except Exception as e:
                logger.error(f"Error creating Application Icon record: {e}")
                return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        with transaction.atomic():
            try:
                serializer = self.get_serializer(instance, data=request.data, partial=True)
                serializer.is_valid(raise_exception=True)
                self.perform_update(serializer)
                logger.info("Application Icon record updated successfully.")
                return Response(serializer.data, status=status.HTTP_200_OK)
            except Exception as e:
                logger.error(f"Error updating Application Icon record: {e}")
                return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)