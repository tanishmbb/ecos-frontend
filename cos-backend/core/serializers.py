from rest_framework import serializers
from .models import FeedItem, Announcement
from events.serializers import EventSerializer
from events.models import Certificate
from rest_framework import serializers
from .models import Announcement, FeedItem, Community, CommunityMembership, CommunityInvite


class AnnouncementSerializer(serializers.ModelSerializer):
    organizer_name = serializers.CharField(source='organizer.username', read_only=True)
    event_details = EventSerializer(source='event', read_only=True)

    class Meta:
        model = Announcement
        fields = [
            'id',
            'title',
            'message',
            'created_at',
            'organizer_name',
            'event',            # INTEGER ID
            'event_details'     # FULL EVENT DATA
        ]



class FeedSerializer(serializers.ModelSerializer):
    event = EventSerializer(read_only=True)
    announcement = AnnouncementSerializer(read_only=True)

    class Meta:
        model = FeedItem
        fields = [
            'id',
            'type',
            'created_at',
            'event',
            'announcement'
        ]
class CommunityInviteSerializer(serializers.ModelSerializer):
    invite_url = serializers.SerializerMethodField()

    class Meta:
        model = CommunityInvite
        fields = [
            "id",
            "community",
            "token",
            "role",
            "max_uses",
            "used_count",
            "expires_at",
            "is_active",
            "created_at",
            "invite_url",
        ]
        read_only_fields = [
            "id",
            "community",
            "token",
            "used_count",
            "is_active",
            "created_at",
            "invite_url",
        ]

    def get_invite_url(self, obj):
        """
        Returns a URL frontend can use, e.g. /join/<token>/.
        You can change the pattern later to match your React routes.
        """
        request = self.context.get("request")
        path = f"/communities/join/{obj.token}/"
        if request is not None:
            return request.build_absolute_uri(path)
        return path
class CommunityMembershipSerializer(serializers.ModelSerializer):
    user_id = serializers.IntegerField(source="user.id", read_only=True)
    username = serializers.CharField(source="user.username", read_only=True)

    class Meta:
        model = CommunityMembership
        fields = [
            "id",
            "community",
            "user_id",
            "username",
            "role",
            "is_active",
            "is_default",
            "last_active_at",
            "joined_at",
        ]
        read_only_fields = [
            "id",
            "community",
            "user_id",
            "username",
            "is_default",
            "last_active_at",
            "joined_at",
        ]
