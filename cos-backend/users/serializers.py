from rest_framework import serializers
from .models import User
from events.models import EventRegistration, EventAttendance
from events.serializers import EventSerializer


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'role',
            'phone',
            'bio',
            'profile_picture',
            'verified',
            'points'
        ]


class UpdateProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['phone', 'bio', 'profile_picture']


class RegistrationSummarySerializer(serializers.ModelSerializer):
    event = EventSerializer(read_only=True)

    class Meta:
        model = EventRegistration
        fields = ['id', 'event', 'registered_at', 'approved']


class AttendanceSummarySerializer(serializers.ModelSerializer):
    event = serializers.SerializerMethodField()

    class Meta:
        model = EventAttendance
        fields = ['id', 'event', 'check_in', 'check_out']

    def get_event(self, obj):
        return EventSerializer(obj.registration.event).data
