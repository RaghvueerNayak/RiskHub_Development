from django.utils.timezone import now
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth import authenticate
from ..models import UserSession
from ..serializers import UserSessionSerializer

class UserLoginView(APIView):
    def post(self, request):
        email = request.data.get('email')
        # Create a session entry
        session = UserSession.objects.create(
            user_email=email,
            login_time=now(),
            user_agent=request.META.get('HTTP_USER_AGENT', ''),
            status='A'  # Active session
        )

        return Response(UserSessionSerializer(session).data, status=status.HTTP_200_OK)


class UserLogoutView(APIView):
    def post(self, request):
        email = request.data.get('email')

        try:
            session = UserSession.objects.filter(user_email=email, status='A').latest('login_time')
            session.logout_time = now()
            session.status = 'L'  # Logout session
            session.save()

            return Response({"message": "Logout successful"}, status=status.HTTP_200_OK)
        except UserSession.DoesNotExist:
            return Response({"error": "No active session found"}, status=status.HTTP_404_NOT_FOUND)
