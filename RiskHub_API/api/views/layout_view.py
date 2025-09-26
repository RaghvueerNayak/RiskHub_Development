from rest_framework import viewsets, status
from rest_framework.response import Response
from ..serializers import LayoutSerializer
from ..models import Layout
from rest_framework.exceptions import ValidationError
from django.db import DatabaseError
import logging

# Initialize Logger
logger = logging.getLogger(__name__)

# Create your views here.
class LayoutViewSet(viewsets.ModelViewSet):
    queryset = Layout.objects.all()
    serializer_class = LayoutSerializer

    def list(self, request, *args, **kwargs):
        try:
            # Get the data from the base list method
            logger.log(msg='Get the data from the base list method',level=1)
            response_data = super().list(request, *args, **kwargs)

            # Modify the response to match the required structure
            return Response({
                'success': True,
                'error':'',
                'data': response_data.data,  # The actual data from the queryset
                'metadata': [
                    {
                        "columnname":"layout_id",
                        "data_type":"bigint",
                        "is_nullable":False,
                        "is_primarykey":True,
                        "default_value":""
                    },
                    {
                        "columnname": "layout_name",
                        "data_type": "string",
                        "is_nullable": False,
                        "is_primarykey": False,
                        "default_value": ""
                    },
                    {
                        "columnname": "layout_metadata",
                        "data_type": "string",
                        "is_nullable": False,
                        "is_primarykey": False,
                        "default_value": ""
                    }
                ]
            })
        except DatabaseError as db_err:
            logger.error(f"Database error in list(): {db_err}", exc_info=True)
            return Response({
                'success': False,
                'error': 'Database error occurred.',
                'metadata': []
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        except Exception as e:
            logger.error(f"Unexpected error in list(): {e}", exc_info=True)
            return Response({
                'success': False,
                'error': 'An unexpected error occurred.',
                'metadata': []
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)