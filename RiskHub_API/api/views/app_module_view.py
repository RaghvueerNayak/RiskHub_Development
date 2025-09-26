from django.db import transaction
import logging
from rest_framework.response import Response
from rest_framework import viewsets,status
from ..serializers import AppModuleSerializer
from ..models import AppModule

# Configure logging
logger = logging.getLogger(__name__)

# Create your views here.
class AppModuleViewSet(viewsets.ModelViewSet):
    queryset = AppModule.objects.all()
    serializer_class = AppModuleSerializer

    def create(self, request, *args, **kwargs):
        with transaction.atomic():
            try:
                serializer = self.get_serializer(data=request.data)
                serializer.is_valid(raise_exception=True)
                self.perform_create(serializer)
                logger.info("App Module created successfully.")
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            except Exception as e:
                logger.error(f"Error creating app module: {e}")
                return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        with transaction.atomic():
            try:
                serializer = self.get_serializer(instance, data=request.data, partial=True)
                serializer.is_valid(raise_exception=True)
                self.perform_update(serializer)
                logger.info("App Module updated successfully.")
                return Response(serializer.data, status=status.HTTP_200_OK)
            except Exception as e:
                logger.error(f"Error updating app module: {e}")
                return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)


    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        with transaction.atomic():
            try:
                instance.delete()
                logger.info("App Module deleted successfully.")
                return Response(status=status.HTTP_204_NO_CONTENT)
            except Exception as e:
                logger.error(f"Error deleting app module: {e}")
                return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

