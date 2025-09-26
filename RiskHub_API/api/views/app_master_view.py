from rest_framework import viewsets
from ..serializers import AppSerializer
from ..models import AppMaster


# Create your views here.
class AppMasterViewSet(viewsets.ModelViewSet):
    queryset = AppMaster.objects.all()
    serializer_class = AppSerializer
