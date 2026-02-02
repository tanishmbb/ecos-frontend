from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from events.models import EventRegistration, EventAttendance, Certificate
from .serializers import (
    UserSerializer,
    UpdateProfileSerializer,
    RegistrationSummarySerializer,
    AttendanceSummarySerializer,

)
from events.certificate_serializer import CertificateSerializer


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)


class UpdateProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request):
        serializer = UpdateProfileSerializer(
            request.user, data=request.data, partial=True
        )
        if serializer.is_valid():
            serializer.save()
            return Response({"message": "Profile updated"})
        return Response(serializer.errors, status=400)


class UserDashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        # All registrations for this user
        registrations_qs = EventRegistration.objects.select_related('event').filter(
            user=user
        ).order_by('-registered_at')

        # Upcoming events (future start_time)
        now = timezone.now()
        upcoming_regs_qs = registrations_qs.filter(
            event__start_time__gte=now
        ).order_by('event__start_time')

        # Attendance records for this user
        attendance_qs = EventAttendance.objects.select_related(
            'registration__event'
        ).filter(
            registration__user=user,
            check_in__isnull=False,
        ).order_by('-check_in')

        total_regs = registrations_qs.count()
        events_attended = attendance_qs.values(
            'registration__event'
        ).distinct().count()

        if total_regs > 0:
            attendance_rate = round((events_attended / total_regs) * 100, 2)
        else:
            attendance_rate = 0

        stats = {
            "total_registrations": total_regs,
            "events_attended": events_attended,
            "attendance_rate": attendance_rate,
        }

        # Build final dashboard payload (already serialized pieces)
        dashboard_data = {
            "user": UserSerializer(user).data,
            "stats": stats,
            "registrations": RegistrationSummarySerializer(
                registrations_qs, many=True
            ).data,
            "upcoming_events": RegistrationSummarySerializer(
                upcoming_regs_qs, many=True
            ).data,
            "attendance": AttendanceSummarySerializer(
                attendance_qs, many=True
            ).data,
            "certificates": CertificateSerializer(
                Certificate.objects.filter(registration__user=user), many=True).data,

        }

        # No extra serializer wrapping – just return the dict
        return Response(dashboard_data)
