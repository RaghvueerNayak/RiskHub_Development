from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from ..utils.dataingestion import DataIngestor


class IngestDataSourceAPIView(APIView):
    def post(self, request, source_id):
        try:
            ingestor = DataIngestor()
            result = ingestor.ingest(source_id)
            return Response(result, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)
