from rest_framework import viewsets,status
from ..serializers import UserConfigSerializer
from ..models import UserConfig
from django.db import transaction
from rest_framework.response import Response
import logging
from rest_framework.decorators import action

# Configure logging
logger = logging.getLogger(__name__)

# Create your views here.
class UserConfigViewSet(viewsets.ModelViewSet):
    queryset = UserConfig.objects.all()
    serializer_class = UserConfigSerializer

    def get_queryset(self):
        """
        Override the default get_queryset to filter based on query parameters.
        """
        queryset = super().get_queryset()

        # Filter by user_email, module_screen, and config_key if provided
        user_email = self.request.query_params.get('user_email', None)
        module_screen = self.request.query_params.get('module_screen', None)
        config_key = self.request.query_params.get('config_key', None)

        if user_email:
            queryset = queryset.filter(user_email=user_email)
        if module_screen:
            queryset = queryset.filter(module_screen=module_screen)
        if config_key:
            queryset = queryset.filter(config_key=config_key)

        return queryset

    @action(detail=False, methods=['get'], url_path='by-email-module-key')
    def get_by_email_module_key(self, request):
        """
        Custom action to get UserConfig by user_email, module_screen, and config_key.
        """
        user_email = request.query_params.get('user_email', None)
        module_screen = request.query_params.get('module_screen', None)
        config_key = request.query_params.get('config_key', None)

        if not all([user_email, module_screen, config_key]):
            return Response({"error": "user_email, module_screen, and config_key are required"},
                            status=status.HTTP_400_BAD_REQUEST)

        try:
            user_config = UserConfig.objects.get(user_email=user_email, module_screen=module_screen,
                                                 config_key=config_key)
            serializer = self.get_serializer(user_config)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except UserConfig.DoesNotExist:
            return Response({"error": "UserConfig not found"}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            logger.error(f"Error retrieving UserConfig: {e}")
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

    def create(self, request, *args, **kwargs):
        with transaction.atomic():
            try:
                serializer = self.get_serializer(data=request.data)
                serializer.is_valid(raise_exception=True)
                self.perform_create(serializer)
                logger.info("UserConfig created successfully.")
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            except Exception as e:
                logger.error(f"Error creating UserConfig: {e}")
                return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        with transaction.atomic():
            try:
                serializer = self.get_serializer(instance, data=request.data, partial=True)
                serializer.is_valid(raise_exception=True)
                self.perform_update(serializer)
                logger.info("UserConfig updated successfully.")
                return Response(serializer.data, status=status.HTTP_200_OK)
            except Exception as e:
                logger.error(f"Error updating UserConfig: {e}")
                return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

