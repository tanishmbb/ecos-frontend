from django.shortcuts import get_object_or_404
from django.http import HttpResponse
from django.conf import settings
from django.utils import timezone
from django.db.models import Avg, Count
from notifications.models import Notification
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework.authentication import BasicAuthentication, SessionAuthentication
from rest_framework_simplejwt.authentication import JWTAuthentication
from django.contrib.auth import get_user_model
from .tasks import (

    send_registration_email_task,
    send_certificate_email_task,
    send_announcement_email_task,
)
from django.utils import timezone
from django.db.models import Q, Count, Avg
from django.db.models.functions import TruncDate

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework import status
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.exceptions import ValidationError
from .throttles import (
    CommunityEventCreateThrottle,
    CommunityAnnouncementCreateThrottle,
    CommunityAnalyticsThrottle,
)

import qrcode
from io import BytesIO
import uuid
import os

from .models import (
    Event,
    EventRegistration,
    EventAttendance,
    Certificate,
    ScanLog,
    Announcement,
    EventFeedback,
    EventTeamMember,
)
from .serializers import (
    EventSerializer,
    RegistrationSerializer,
    AttendanceSerializer,
    EventTeamMemberSerializer,
)
from .certificate_serializer import CertificateSerializer
from .certificate_generator import generate_certificate_pdf
from . import serializers as event_serializers
from .analytics import get_event_stats, get_organizer_stats, get_community_stats
from .emails import (
    send_registration_email,
    send_certificate_email,
    send_announcement_email,
)

from core.models import Community, CommunityMembership

# FeedItem is optional; don't break if missing
try:
    from core.models import FeedItem
except Exception:
    FeedItem = None

User = get_user_model()


# -----------------------------
# Helpers
# -----------------------------
from rest_framework import status  # you already have this imported

# ...

def api_error(message: str, status_code=status.HTTP_400_BAD_REQUEST):
    """
    Small helper to standardize error responses across the events app.
    Always returns: {"error": "<message>"} with the given status code.
    """
    return Response({"error": message}, status=status_code)

def get_active_community_id_for_user(user):
    """
    Returns the ID of the user's active/default community, or None if not set.
    """
    membership = (
        CommunityMembership.objects
        .filter(user=user, is_active=True, is_default=True)
        .select_related("community")
        .first()
    )
    return membership.community_id if membership else None


def user_can_manage_event_team(user, event) -> bool:
    """
    True if user is a manager at community level (owner/admin/organizer)
    for the event's community.
    """
    if not user.is_authenticated:
        return False

    if not hasattr(event, "community") or event.community is None:
        return False

    try:
        membership = CommunityMembership.objects.get(
            community=event.community,
            user=user,
            is_active=True,
        )
    except CommunityMembership.DoesNotExist:
        return False

    return membership.role in (
        CommunityMembership.ROLE_OWNER,
        CommunityMembership.ROLE_ADMIN,
        CommunityMembership.ROLE_ORGANIZER,
    )


def user_can_manage_event_attendance(user, event):
    if not user or not getattr(user, "is_authenticated", False):
        return False

    # System-level
    if user_is_system_admin(user):
        return True

    if not event:
        return False

    # Event organizer
    if getattr(event, "organizer_id", None) == user.id:
        return True

    # Community-level elevated roles
    if event.community_id:
        membership_exists = CommunityMembership.objects.filter(
            community=event.community,
            user=user,
            is_active=True,
            role__in=[
                CommunityMembership.ROLE_OWNER,
                CommunityMembership.ROLE_ORGANIZER,
                CommunityMembership.ROLE_ADMIN,
            ],
        ).exists()
        if membership_exists:
            return True

    # Event team roles allowed to handle attendance
    return EventTeamMember.objects.filter(
        event=event,
        user=user,
        is_active=True,
        role__in=[
            EventTeamMember.ROLE_HOST,
            EventTeamMember.ROLE_CO_HOST,
            EventTeamMember.ROLE_VOLUNTEER,
        ],
    ).exists()


def user_is_system_admin(user) -> bool:
    """
    Global/system manager flag based on user.role.
    Treats both 'organizer' and 'admin' (and superuser) as elevated.
    """
    if not user or not getattr(user, "is_authenticated", False):
        return False

    if getattr(user, "is_superuser", False):
        return True

    role = getattr(user, "role", None)
    return role in ("organizer", "admin")


def user_can_edit_event(user, event) -> bool:
    """
    Who can edit/delete the event or manage registrations/announcements?
    - direct event.organizer
    - global admin (user.role == 'admin')
    - community-level managers (owner/admin/organizer for event.community)
    - event team with host / co_host role
    """
    if not user.is_authenticated:
        return False

    # Direct organizer or global admin
    if user == event.organizer or user_is_system_admin(user):
        return True

    # Community-level roles
    if hasattr(event, "community") and event.community is not None:
        try:
            membership = CommunityMembership.objects.get(
                community=event.community,
                user=user,
                is_active=True,
            )
        except CommunityMembership.DoesNotExist:
            membership = None

        if membership and membership.role in (
            CommunityMembership.ROLE_OWNER,
            CommunityMembership.ROLE_ADMIN,
            CommunityMembership.ROLE_ORGANIZER,
        ):
            return True

    # Event team managers (host/co_host)
    return EventTeamMember.objects.filter(
        event=event,
        user=user,
        is_active=True,
        role__in=[EventTeamMember.ROLE_HOST, EventTeamMember.ROLE_CO_HOST],
    ).exists()


def user_can_view_event_analytics(user, event) -> bool:
    """
    For now, same set as 'edit event'.
    """
    return user_can_edit_event(user, event)



# -----------------------------
# Community endpoints (events context)
# -----------------------------
class CommunityListCreateView(APIView):
    """
    GET  /communities/   → list communities user belongs to
    POST /communities/   → create community + assign owner role
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        memberships = (
            CommunityMembership.objects
            .select_related("community")
            .filter(user=request.user, is_active=True)
        )
        communities = [m.community for m in memberships]

        serializer = event_serializers.CommunitySerializer(communities, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = event_serializers.CommunitySerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=400)

        community = serializer.save(created_by=request.user)

        CommunityMembership.objects.create(
            community=community,
            user=request.user,
            role=CommunityMembership.ROLE_OWNER,
            is_active=True,
        )

        return Response(
            event_serializers.CommunitySerializer(community).data,
            status=201,
        )


class CommunityMembersView(APIView):
    """
    GET /communities/<id>/members/ → list members (requires organizer/admin/owner)
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, community_id):
        community = get_object_or_404(Community, pk=community_id)

        membership = CommunityMembership.objects.filter(
            community=community,
            user=request.user,
            is_active=True,
        ).first()

        if not membership or membership.role not in [
            CommunityMembership.ROLE_OWNER,
            CommunityMembership.ROLE_ORGANIZER,
            CommunityMembership.ROLE_ADMIN,
        ]:
            return Response({"error": "Not allowed"}, status=403)

        members = (
            CommunityMembership.objects
            .select_related("user", "community")
            .filter(community=community, is_active=True)
            .order_by("user__username")
        )

        serializer = event_serializers.CommunityMembershipSerializer(members, many=True)
        return Response(serializer.data)


class AddCommunityMemberView(APIView):
    """
    POST /communities/<id>/members/add/
        Body → { user_id, role }
    Only owner can add/update member
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, community_id):
        community = get_object_or_404(Community, pk=community_id)

        owner_membership = CommunityMembership.objects.filter(
            community=community,
            user=request.user,
            role=CommunityMembership.ROLE_OWNER,
            is_active=True,
        ).first()

        if not owner_membership:
            return Response({"error": "Only owner can add members"}, status=403)

        user_id = request.data.get("user_id")
        role = request.data.get("role", CommunityMembership.ROLE_MEMBER)

        if not user_id:
            return Response({"error": "user_id is required"}, status=400)

        if role not in dict(CommunityMembership.ROLE_CHOICES):
            return Response({"error": "Invalid role"}, status=400)

        target_user = get_object_or_404(User, pk=user_id)

        membership, created = CommunityMembership.objects.get_or_create(
            community=community,
            user=target_user,
            defaults={"role": role, "is_active": True},
        )

        if not created:
            membership.role = role
            membership.is_active = True
            membership.save(update_fields=["role", "is_active"])

        serializer = event_serializers.CommunityMembershipSerializer(membership)
        return Response(serializer.data, status=201 if created else 200)

from rest_framework.permissions import AllowAny

class PublicCommunityEventsView(APIView):
    """
    GET /api/events/public/<community_slug>/

    Public endpoint — no auth required.

    Returns:
    - community branding
    - list of public events (future + ongoing)
    """
    permission_classes = [AllowAny]

    def get(self, request, community_slug):
        # 1. Resolve community by slug
        community = get_object_or_404(Community, slug=community_slug, is_active=True)

        now = timezone.now()

        # 2. Fetch upcoming / ongoing public events
        events_qs = (
    Event.objects
    .filter(
        community=community,
        is_public=True,
        status=Event.STATUS_APPROVED,
    )
    .order_by("start_time")
)


        event_data = event_serializers.EventSerializer(
            events_qs,
            many=True,
            context={"request": request},
        ).data

        # 3. Branding info
        comm_data = event_serializers.CommunitySerializer(
            community,
            context={"request": request},
        ).data

        return Response(
            {
                "community": {
                    "id": community.id,
                    "name": community.name,
                    "slug": community.slug,
                    "description": community.description,
                    "primary_color": comm_data.get("primary_color"),
                    "logo_url": comm_data.get("logo_url"),
                    "certificate_template_url": comm_data.get("certificate_template_url"),
                },
                "events": event_data,
                "count": len(event_data),
            },
            status=status.HTTP_200_OK,
        )

# -----------------------------
# Event Create + List
# -----------------------------
class EventListCreateView(APIView):
    permission_classes = [IsAuthenticated]
    throttle_classes = [CommunityEventCreateThrottle]
    def get(self, request):
        """
        List events with optional filters:

        - ?community_id=<id> or ?community=<id>
        - ?status=upcoming|past|ongoing
        - ?mine=true              (events related to current user)
        - ?public=true            (only is_public events)
        - ?ordering=start_time|-start_time|created_at|-created_at
        - ?search=...             (title/description contains)
        - ?limit=<int>            (max items, max 100; default = all)
        - ?offset=<int>           (skip first N items; default = 0)
        """
        qs = Event.objects.all()
        user = request.user
        qs = qs.filter(status=Event.STATUS_APPROVED)
        # --- Community filter (existing + alias) ---
        community_id = request.query_params.get("community_id") or request.query_params.get("community")
        if community_id:
            qs = qs.filter(community_id=community_id)

        # --- Status filter: upcoming / past / ongoing ---
        status_param = request.query_params.get("status")
        now = timezone.now()
        if status_param == "upcoming":
            qs = qs.filter(start_time__gte=now)
        elif status_param == "past":
            qs = qs.filter(end_time__lt=now)
        elif status_param == "ongoing":
            qs = qs.filter(start_time__lte=now, end_time__gte=now)

        # --- "Mine" filter: events related to the current user ---
        mine_param = request.query_params.get("mine")
        if mine_param and mine_param.lower() in ("1", "true", "yes"):
            user = request.user
            qs = qs.filter(
                Q(organizer=user) |
                Q(eventregistration__user=user) |
                Q(team_members__user=user, team_members__is_active=True)
            ).distinct()

        # --- Public-only filter ---
        public_param = request.query_params.get("public")
        if public_param and public_param.lower() in ("1", "true", "yes"):
            qs = qs.filter(is_public=True)

        # --- Search filter (title / description) ---
        search = request.query_params.get("search")
        if search:
            qs = qs.filter(
                Q(title__icontains=search) |
                Q(description__icontains=search)
            )

        # --- Ordering ---
        ordering = request.query_params.get("ordering")
        allowed_ordering = {"start_time", "-start_time", "created_at", "-created_at"}
        if ordering in allowed_ordering:
            qs = qs.order_by(ordering)
        else:
            qs = qs.order_by("-start_time")  # existing default

        # --- Pagination: limit & offset (optional, non-breaking) ---
        limit = request.query_params.get("limit")
        offset = request.query_params.get("offset")

        try:
            limit_val = int(limit) if limit is not None else None
            offset_val = int(offset) if offset is not None else None
        except ValueError:
            return Response({"error": "Invalid pagination params"}, status=400)

        if limit_val is not None:
            if limit_val < 1:
                limit_val = 1
            if limit_val > 100:
                limit_val = 100

        if offset_val is not None and offset_val < 0:
            offset_val = 0

        if offset_val is not None and limit_val is not None:
            qs = qs[offset_val : offset_val + limit_val]
        elif offset_val is not None:
            qs = qs[offset_val:]
        elif limit_val is not None:
            qs = qs[:limit_val]

        serializer = event_serializers.EventSerializer(qs, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = event_serializers.EventSerializer(
            data=request.data,
            context={"request": request},
        )
        if not serializer.is_valid():
            return Response(serializer.errors, status=400)

        community = None
        community_id = serializer.validated_data.get("community_id")

        membership = None
        if community_id is not None:
            # Make sure community exists and is active
            community = get_object_or_404(Community, pk=community_id, is_active=True)

            # Check membership & role
            membership = CommunityMembership.objects.filter(
                community=community,
                user=request.user,
                is_active=True,
            ).first()

            if not membership or membership.role not in [
                CommunityMembership.ROLE_OWNER,
                CommunityMembership.ROLE_ORGANIZER,
                CommunityMembership.ROLE_ADMIN,
            ]:
                return Response(
                    {"error": "You are not allowed to create events in this community."},
                    status=403,
                )

        # Decide initial status
        if user_is_system_admin(request.user):
            initial_status = Event.STATUS_APPROVED
        elif membership and membership.role in [
            CommunityMembership.ROLE_OWNER,
            CommunityMembership.ROLE_ADMIN,
        ]:
            initial_status = Event.STATUS_APPROVED
        else:
            # Organizer or others -> could be pending (tweak as you like)
            initial_status = Event.STATUS_PENDING

        event = serializer.save(
            organizer=request.user,
            community=community,
            status=initial_status,
        )

        out = event_serializers.EventSerializer(event).data
        return Response(out, status=201)

class EventApprovalView(APIView):
    """
    POST /api/events/events/<event_id>/approve/
    POST /api/events/events/<event_id>/reject/

    Body (optional):
    {
      "status": "approved" | "rejected"
    }

    If path is /approve/, status defaults to "approved".
    If path is /reject/, status defaults to "rejected".
    """
    authentication_classes = [
        JWTAuthentication,
        SessionAuthentication,
        BasicAuthentication,
    ]
    permission_classes = [IsAuthenticated]

    def post(self, request, event_id, action):
        try:
            event = Event.objects.select_related("community").get(pk=event_id)
        except Event.DoesNotExist:
            return Response({"error": "Event not found"}, status=404)

        user = request.user

        # System admin can always approve/reject
        if user_is_system_admin(user):
            can_manage = True
        else:
            # Community owner/admin can approve/reject
            if not event.community_id:
                return Response({"error": "Event has no community"}, status=400)

            membership = CommunityMembership.objects.filter(
                community=event.community,
                user=user,
                is_active=True,
            ).first()

            can_manage = membership and membership.role in [
                CommunityMembership.ROLE_OWNER,
                CommunityMembership.ROLE_ADMIN,
            ]

        if not can_manage:
            return Response({"error": "Not allowed"}, status=403)

        # Decide new status
        requested_status = request.data.get("status")
        if action == "approve":
            new_status = Event.STATUS_APPROVED
        elif action == "reject":
            new_status = Event.STATUS_REJECTED
        else:
            return Response({"error": "Invalid action"}, status=400)

        # Allow override if explicitly sent and valid
        if requested_status in [
            Event.STATUS_APPROVED,
            Event.STATUS_REJECTED,
            Event.STATUS_PENDING,
        ]:
            new_status = requested_status

        event.status = new_status
        event.save(update_fields=["status"])

        return Response(
            {
                "event_id": event.id,
                "new_status": event.status,
            },
            status=200,
        )

# -----------------------------
# Event Detail / Edit / Delete
# -----------------------------
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from django.shortcuts import get_object_or_404

from .models import Event
from .serializers import EventSerializer

from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from django.shortcuts import get_object_or_404

from .models import Event
from .serializers import EventSerializer

class PublicEventDetailView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, event_id):
        event = get_object_or_404(
            Event,
            id=event_id,
            is_public=True,
            status=Event.STATUS_APPROVED,
        )

        serializer = EventSerializer(
            event,
            context={"request": request}
        )
        return Response(serializer.data)
from .models import Community
from events.serializers import CommunitySerializer

class PublicCommunityListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        qs = Community.objects.filter(is_active=True).order_by("name")
        serializer = CommunitySerializer(
            qs,
            many=True,
            context={"request": request}
        )
        return Response(serializer.data)

class EventDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, pk):
        try:
            return Event.objects.get(pk=pk)
        except Event.DoesNotExist:
            return None

    def get(self, request, pk):
        event = self.get_object(pk)
        if event is None:
            return api_error("Event not found", status.HTTP_404_NOT_FOUND)

        serializer = EventSerializer(event)
        return Response(serializer.data)

    def put(self, request, pk):
        event = self.get_object(pk)
        if event is None:
            return api_error("Event not found", status.HTTP_404_NOT_FOUND)

        if not user_can_edit_event(request.user, event):
            return api_error(
                "You do not have permission to edit this event.",
                status.HTTP_403_FORBIDDEN,
            )

        serializer = EventSerializer(event, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        event = self.get_object(pk)
        if event is None:
            return api_error("Event not found", status.HTTP_404_NOT_FOUND)

        if not user_can_edit_event(request.user, event):
            return api_error(
                "You do not have permission to delete this event.",
                status.HTTP_403_FORBIDDEN,
            )

        event.delete()
        return Response({"message": "Event deleted"})


# -----------------------------
# Registration
# -----------------------------
class RegisterEventView(APIView):
    authentication_classes = [
        JWTAuthentication,
        SessionAuthentication,
        BasicAuthentication,
    ]
    permission_classes = [IsAuthenticated]

    def post(self, request, event_id):
        # 1) ensure event exists
        event = get_object_or_404(Event, pk=event_id)

        # 2) prevent duplicate registration for the same user
        existing = EventRegistration.objects.filter(
            event=event,
            user=request.user,
        ).first()

        if existing:
            return Response(
                {
                    "registered": True,
                    "registration_id": existing.id,
                },
                status=status.HTTP_409_CONFLICT,
            )


        # 3) enforce capacity if set (>0)
        if event.capacity and event.capacity > 0:
            current_count = EventRegistration.objects.filter(event=event).count()
            if current_count >= event.capacity:
                return api_error(
                    "Event is full",
                    status.HTTP_400_BAD_REQUEST,
                )

        # 4) create registration
        reg = EventRegistration.objects.create(event=event, user=request.user)
        EventAttendance.objects.create(
        registration=reg
        )
        # 5) create attendance record (one-to-one)
        attendance, created = EventAttendance.objects.get_or_create(registration=reg)

        # 6) send registration confirmation email (console backend for now)
        try:
            send_registration_email(reg, request=request)
        except Exception:
            # don't break the API if email fails
            pass

        # 7) return serialized registration
        serializer = RegistrationSerializer(reg)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class CancelRegistrationView(APIView):
    authentication_classes = [
        JWTAuthentication,
        SessionAuthentication,
        BasicAuthentication,
    ]
    permission_classes = [IsAuthenticated]

    def post(self, request, event_id):
        try:
            reg = EventRegistration.objects.get(event_id=event_id, user=request.user)
        except EventRegistration.DoesNotExist:
            return api_error(
                "You are not registered for this event.",
                status.HTTP_400_BAD_REQUEST,
            )

        reg.delete()
        return Response({"message": "Registration canceled"})

from rest_framework_simplejwt.authentication import JWTAuthentication

class EventRegistrationsView(APIView):
    authentication_classes = [
        JWTAuthentication,
        SessionAuthentication,
        BasicAuthentication,
    ]
    permission_classes = [IsAuthenticated]

    def get(self, request, event_id):
        try:
            event = Event.objects.get(pk=event_id)
        except Event.DoesNotExist:
            return api_error("Event not found", status.HTTP_404_NOT_FOUND)

        if not user_can_edit_event(request.user, event):
            return api_error(
                "You do not have permission to view registrations for this event.",
                status.HTTP_403_FORBIDDEN,
            )

        regs = EventRegistration.objects.filter(event=event)
        serializer = RegistrationSerializer(regs, many=True)
        return Response(serializer.data)


# -----------------------------
# Event Announcements
# -----------------------------
class EventAnnouncementListCreateView(APIView):
    """
    GET  /api/v1/events/<event_id>/announcements/
    POST /api/v1/events/<event_id>/announcements/
      - GET: visible to event managers OR any registered user
      - POST: only event managers
    """
    permission_classes = [IsAuthenticated]
    throttle_classes = [CommunityEventCreateThrottle]
    def get_event(self, event_id):
        return get_object_or_404(Event, pk=event_id)

    def get(self, request, event_id):
        event = self.get_event(event_id)

        is_manager = user_can_edit_event(request.user, event)
        is_registered = EventRegistration.objects.filter(
            event=event,
            user=request.user,
        ).exists()

        if not (is_manager or is_registered):
            return Response({"error": "Not allowed"}, status=status.HTTP_403_FORBIDDEN)

        announcements = (
            Announcement.objects
            .select_related("posted_by", "event")
            .filter(event=event)
            .order_by("-created_at")
        )

        serializer = event_serializers.AnnouncementSerializer(announcements, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request, event_id):
        event = self.get_event(event_id)

        if not user_can_edit_event(request.user, event):
            return Response(
                {"error": "Only event managers can create announcements"},
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = event_serializers.AnnouncementSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        announcement = serializer.save(
            event=event,
            posted_by=request.user,
        )
        reg_users = EventRegistration.objects.filter(event=event).select_related("user")

        bulk_notifications = [
            Notification(
                user=reg.user,
                event=event,
                type=Notification.TYPE_EVENT_ANNOUNCEMENT,
                title=f"New announcement for {event.title}",
                body=announcement.title,
            )
            for reg in reg_users
        ]

        Notification.objects.bulk_create(bulk_notifications, ignore_conflicts=True)

        # Try to send announcement emails asynchronously
        try:
            send_announcement_email_task.delay(announcement.id)
        except Exception:
            # fallback to sync if Celery not available
            try:
                send_announcement_email(announcement, request=request)
            except Exception:
                pass

        out = event_serializers.AnnouncementSerializer(announcement).data
        return Response(out, status=status.HTTP_201_CREATED)

from events.tasks import issue_certificate_after_attendance

# -----------------------------
# QR Scan + QR Image
# -----------------------------
from django.utils import timezone

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.throttling import ScopedRateThrottle
from rest_framework import status

from events.models import EventAttendance, EventTeamMember, ScanLog
from events.tasks import issue_certificate_after_attendance
from rest_framework.response import Response
from rest_framework import status


def api_error(message, status_code):
    return Response(
        {
            "success": False,
            "error": message,
        },
        status=status_code,
    )


class ScanQRView(APIView):
    """
    POST /api/v1/events/scan/<qr_code>/

    Allowed scanners:
    - Event organizer
    - Community admin
    - Event team: host / co_host / volunteer
    """

    permission_classes = [IsAuthenticated]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "qr-scan"

    def post(self, request, qr_code):
        ip_address = request.META.get(
            "HTTP_X_FORWARDED_FOR",
            request.META.get("REMOTE_ADDR"),
        )
        scanner = request.user
        qr_code_str = str(qr_code)

        # -------------------------------------------------
        # 1) Lookup attendance by QR code
        # -------------------------------------------------
        try:
            attendance = (
                EventAttendance.objects
                .select_related(
                    "registration__event",
                    "registration__user",
                )
                .get(qr_code=qr_code)
            )
        except EventAttendance.DoesNotExist:
            ScanLog.objects.create(
                event=None,
                registration=None,
                scanned_by=scanner,
                qr_code=qr_code_str,
                ip_address=ip_address,
                action=ScanLog.ACTION_INVALID_QR,
            )
            return api_error("Invalid QR code", status.HTTP_404_NOT_FOUND)

        registration = attendance.registration
        event = registration.event

        # -------------------------------------------------
        # 2) Permission check (INLINE, SAFE)
        # -------------------------------------------------
        is_event_organizer = scanner == event.organizer
        is_admin = getattr(scanner, "role", None) == "admin"
        is_event_team = EventTeamMember.objects.filter(
            event=event,
            user=scanner,
            is_active=True,
        ).exists()

        if not (is_event_organizer or is_admin or is_event_team):
            ScanLog.objects.create(
                event=event,
                registration=registration,
                scanned_by=scanner,
                qr_code=qr_code_str,
                ip_address=ip_address,
                action=ScanLog.ACTION_UNAUTHORIZED,
            )
            return api_error(
                "Not allowed to scan for this event.",
                status.HTTP_403_FORBIDDEN,
            )

        # -------------------------------------------------
        # 3) CHECK-IN (first scan)
        # -------------------------------------------------
        if attendance.check_in is None:
            attendance.check_in = timezone.now()
            attendance.save(update_fields=["check_in"])

            # schedule certificate generation after 10 hours
            issue_certificate_after_attendance.apply_async(
                args=[attendance.id],
                countdown=60 * 0.5  # 10 hours
            )

            ScanLog.objects.create(
                event=event,
                registration=registration,
                scanned_by=scanner,
                qr_code=qr_code_str,
                ip_address=ip_address,
                action=ScanLog.ACTION_CHECK_IN,
            )

            return Response(
                {
                    "message": "Check-in successful",
                    "registration_id": registration.id,
                    "attendee": registration.user.username if registration.user else None,
                    "checked_at": attendance.check_in,
                    "scanned_by": getattr(scanner, "username", None),
                    "scanner_ip": ip_address,
                },
                status=status.HTTP_200_OK,
            )

        # -------------------------------------------------
        # 4) CHECK-OUT (second scan)
        # -------------------------------------------------
        if attendance.check_out is None:
            attendance.check_out = timezone.now()
            attendance.save(update_fields=["check_out"])

            ScanLog.objects.create(
                event=event,
                registration=registration,
                scanned_by=scanner,
                qr_code=qr_code_str,
                ip_address=ip_address,
                action=ScanLog.ACTION_CHECK_OUT,
            )

            return Response(
                {
                    "message": "Check-out successful",
                    "registration_id": registration.id,
                    "attendee": registration.user.username if registration.user else None,
                    "checked_in_at": attendance.check_in,
                    "checked_out_at": attendance.check_out,
                    "scanned_by": getattr(scanner, "username", None),
                    "scanner_ip": ip_address,
                },
                status=status.HTTP_200_OK,
            )

        # -------------------------------------------------
        # 5) Already completed
        # -------------------------------------------------
        ScanLog.objects.create(
            event=event,
            registration=registration,
            scanned_by=scanner,
            qr_code=qr_code_str,
            ip_address=ip_address,
            action=ScanLog.ACTION_ALREADY_COMPLETED,
        )

        return Response(
            {
                "message": "Attendance already completed",
                "registration_id": registration.id,
                "attendee": registration.user.username if registration.user else None,
                "checked_in_at": attendance.check_in,
                "checked_out_at": attendance.check_out,
                "scanned_by": getattr(scanner, "username", None),
                "scanner_ip": ip_address,
            },
            status=status.HTTP_200_OK,
        )
class RegistrationQRImageView(APIView):
    authentication_classes = []
    permission_classes = []
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "qr-image"

    def get(self, request, reg_id):
        try:
            reg = EventRegistration.objects.select_related("event", "user").get(pk=reg_id)
        except EventRegistration.DoesNotExist:
            return Response({"error": "Registration not found"}, status=404)

        attendance, created = EventAttendance.objects.get_or_create(registration=reg)
        qr_payload = str(attendance.qr_code)

        qr_img = qrcode.make(qr_payload)
        buffer = BytesIO()
        qr_img.save(buffer, format="PNG")
        buffer.seek(0)

        response = HttpResponse(buffer.getvalue(), content_type="image/png")
        response["Cache-Control"] = "no-store"
        return response


# -----------------------------
# Event Analytics
# -----------------------------
class EventAnalyticsView(APIView):
    """
    GET /api/events/events/<event_id>/analytics/

    Returns analytics for a single event:
    - registrations, attendance, attendance_rate
    - feedback count + avg rating + rating distribution
    - registration timeline by date
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, event_id):
        try:
            event = Event.objects.get(pk=event_id)
        except Event.DoesNotExist:
            return Response({"error": "Event not found"}, status=404)

        # Permission: only event managers (same rule as edit)
        if not user_can_edit_event(request.user, event):
            return Response({"error": "Not allowed"}, status=403)

        # --- Registration + attendance ---
        reg_qs = EventRegistration.objects.filter(event=event)
        total_registrations = reg_qs.count()

        att_qs = EventAttendance.objects.filter(
            registration__event=event,
            check_in__isnull=False,
        )
        total_attended = att_qs.count()

        attendance_rate = None
        if total_registrations > 0:
            attendance_rate = round((total_attended / total_registrations) * 100, 2)

        # --- Feedback stats ---
        fb_qs = EventFeedback.objects.filter(event=event)
        feedback_count = fb_qs.count()

        avg_rating = fb_qs.aggregate(avg=Avg("rating"))["avg"]
        if avg_rating is not None:
            avg_rating = round(float(avg_rating), 2)

        # rating distribution 1..5
        rating_distribution = {
            str(star): fb_qs.filter(rating=star).count()
            for star in range(1, 6)
        }

        # --- Registration timeline (by date) ---
        registration_timeline_qs = (
            reg_qs.annotate(date=TruncDate("registered_at"))
            .values("date")
            .annotate(count=Count("id"))
            .order_by("date")
        )
        registration_timeline = [
            {"date": r["date"], "count": r["count"]}
            for r in registration_timeline_qs
        ]

        data = {
            # Backwards-compatible: old tests expect a string here
            "event": event.title,

            # New structured info for richer clients
            "event_info": {
                "id": event.id,
                "title": event.title,
                "community_id": event.community_id,
            },

            # New-style sections
            "registrations": {
                "total": total_registrations,
                "timeline": registration_timeline,
            },
            "attendance": {
                "total_attended": total_attended,
                "attendance_rate": attendance_rate,
            },
            "feedback": {
                "count": feedback_count,
                "avg_rating": avg_rating,
                "rating_distribution": rating_distribution,
            },

            # Backwards-compatible 'stats' block for older tests/clients
            "stats": {
                "total_registrations": total_registrations,
                "total_attended": total_attended,
                "attendance_rate": attendance_rate,
                "feedback_count": feedback_count,
                "avg_rating": avg_rating,
            },
        }
        return Response(data)


# -----------------------------
# Feedback
# -----------------------------
class SubmitFeedbackView(APIView):
    """
    POST /api/v1/events/<event_id>/feedback/submit/
    - Only registered users can submit feedback.
    - Event should be in the past (start_time < now) to give feedback.
    - One feedback per user per event; subsequent calls update existing feedback.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, event_id):
        event = get_object_or_404(Event, pk=event_id)

        is_registered = EventRegistration.objects.filter(
            event=event, user=request.user
        ).exists()
        if not is_registered:
            return Response(
                {"error": "You are not registered for this event"},
                status=status.HTTP_403_FORBIDDEN,
            )

        now = timezone.now()
        if event.start_time > now:
            return Response(
                {"error": "You can only give feedback after the event starts"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        existing = EventFeedback.objects.filter(
            event=event,
            user=request.user,
        ).first()

        if existing:
            serializer = event_serializers.EventFeedbackSerializer(
                existing,
                data=request.data,
                partial=True,
            )
        else:
            serializer = event_serializers.EventFeedbackSerializer(
                data=request.data,
            )

        if serializer.is_valid():
            feedback = serializer.save(
                event=event,
                user=request.user,
            )
            return Response(
                event_serializers.EventFeedbackSerializer(feedback).data,
                status=status.HTTP_201_CREATED if not existing else status.HTTP_200_OK,
            )

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class OrganizerAnalyticsView(APIView):
    permission_classes = [IsAuthenticated]
    throttle_classes = [CommunityEventCreateThrottle]
    def get(self, request):
        # Only organizer or admin can access this (global roles)
        if getattr(request.user, "role", None) not in ["organizer", "admin"]:
            return Response({"error": "Not allowed"}, status=status.HTTP_403_FORBIDDEN)

        community_id = (
            request.query_params.get("community_id")
            or request.headers.get("X-Community-ID")
        )
        if not community_id:
            community_id = get_active_community_id_for_user(request.user)

        stats = get_organizer_stats(request.user, community_id=community_id)

        return Response(
            {
                "organizer": request.user.username,
                "stats": stats,
            },
            status=status.HTTP_200_OK,
        )


# -----------------------------
# Certificates
# -----------------------------
class IssueCertificateView(APIView):
    """
    POST /api/v1/event/<event_id>/certificate/<user_id>/
    - Only the event organizer or admin can call this.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, event_id, user_id):
        try:
            reg = EventRegistration.objects.get(event_id=event_id, user_id=user_id)
        except EventRegistration.DoesNotExist:
            return Response({"error": "Registration not found"}, status=status.HTTP_404_NOT_FOUND)

        event = reg.event
        if not user_can_edit_event(request.user, event):
            return Response({"error": "Not allowed"}, status=status.HTTP_403_FORBIDDEN)

        cert, created = Certificate.objects.get_or_create(registration=reg)

        if not getattr(cert, "cert_token", None):
            cert.cert_token = uuid.uuid4().hex

        try:
            if created or not cert.pdf:
                pdf_relative_path = generate_certificate_pdf(reg.user, reg.event, cert.id)
                cert.pdf = pdf_relative_path
                cert.save()
            else:
                cert.save()
        except Exception as e:
            return Response(
                {"error": "Failed to generate certificate PDF", "detail": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        # 6. Push to feed if FeedItem is available in your project
        if FeedItem is not None:
            try:
                FeedItem.objects.create(type="certificate", certificate=cert)
            except Exception:
                # ignore feed errors; certificate issuance is primary
                pass

        # 🔹 Optionally queue async PDF generation if you want it decoupled
        # (right now, PDF is already generated above if created/missing file)
        # generate_certificate_pdf_task.delay(cert.id)

        # 7. Send certificate email asynchronously
        try:
            send_certificate_email_task.delay(cert.id)
        except Exception:
            # fallback to sync if Celery not available
            try:
                send_certificate_email(cert, request=request)
            except Exception:
                pass

        # 8. Serialize and return (use request in context so serializer can build absolute pdf_url)

        serializer = CertificateSerializer(cert, context={"request": request})
        Notification.objects.create(
            user=reg.user,
            event=event,
            type=Notification.TYPE_CERTIFICATE_ISSUED,
            title=f"Certificate issued for {event.title}",
            body="Your certificate has been generated and is now available in your dashboard.",
        )
        return Response(serializer.data, status=status.HTTP_201_CREATED)


@api_view(["GET"])
@permission_classes([AllowAny])
@throttle_classes([ScopedRateThrottle])
def verify_certificate_view(request, event_id, cert_token):
    """
    Public verification endpoint for certificates.
    URL: /api/v1/event/<event_id>/certificate/verify/<cert_token>/
    """
    request.throttle_scope = "cert-verify"
    cert = get_object_or_404(
        Certificate,
        cert_token=cert_token,
        registration__event_id=event_id,
    )

    pdf_url = None
    try:
        if cert.pdf:
            if hasattr(cert.pdf, "url"):
                pdf_url = (
                    request.build_absolute_uri(cert.pdf.url)
                    if request is not None
                    else cert.pdf.url
                )
            else:
                media_url = getattr(settings, "MEDIA_URL", "/media/")
                pdf_url = (
                    request.build_absolute_uri(os.path.join(media_url, cert.pdf))
                    if request is not None
                    else os.path.join(media_url, cert.pdf)
                )
    except Exception:
        pdf_url = None

    return Response(
        {
            "valid": True,
            "certificate_id": cert.id,
            "event_id": cert.registration.event.id,
            "event": cert.registration.event.title,
            "user": cert.registration.user.username if cert.registration.user else None,
            "issued_at": cert.issued_at,
            "pdf_url": pdf_url,
        },
        status=status.HTTP_200_OK,
    )


# -----------------------------
# "My" views (per user)
# -----------------------------
class MyUpcomingEventsView(APIView):
    """
    GET /api/v1/events/me/upcoming/
    Returns upcoming (or ongoing) events the current user is registered for,
    enriched with registration, attendance, certificate, and feedback info.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        now = timezone.now()

        regs = (
            EventRegistration.objects
            .select_related("event", "event__organizer")
            .select_related("attendance")
            .select_related("certificate")
            .filter(
                user=request.user,
                event__end_time__gte=now,
            )
        )

        community_id = (
            request.query_params.get("community_id")
            or request.headers.get("X-Community-ID")
        )
        if not community_id:
            community_id = get_active_community_id_for_user(request.user)

        if community_id:
            regs = regs.filter(event__community_id=community_id)

        regs = regs.order_by("event__start_time")

        event_ids = [reg.event_id for reg in regs]
        feedback_map = {
            fb.event_id: fb
            for fb in EventFeedback.objects.filter(
                event_id__in=event_ids,
                user=request.user,
            )
        }

        enriched = []
        for reg in regs:
            event = reg.event
            attendance = getattr(reg, "attendance", None)
            certificate = getattr(reg, "certificate", None)
            feedback = feedback_map.get(event.id)

            event_data = event_serializers.EventSerializer(event).data
            event_data["registration_id"] = reg.id

            event_data["attendance"] = {
                "checked_in": bool(attendance and attendance.check_in),
                "checked_out": bool(attendance and attendance.check_out),
            }

            cert_data = None
            if certificate:
                cert_data = event_serializers.CertificateSerializer(
                    certificate,
                    context={"request": request},
                    many=False,
                ).data
            event_data["certificate"] = cert_data

            feedback_block = {
                "given": feedback is not None,
                "rating": feedback.rating if feedback else None,
                "comment": feedback.comment if feedback else None,
            }

            can_give = event.start_time <= now and feedback is None
            event_data["feedback"] = feedback_block
            event_data["can_give_feedback"] = can_give

            enriched.append(event_data)

        return Response(enriched, status=status.HTTP_200_OK)


class MyAnnouncementsView(APIView):
    """
    GET /api/v1/events/me/announcements/
    All announcements for events the current user is registered to,
    ordered by newest first.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        community_id = request.query_params.get("community_id")

        regs_qs = EventRegistration.objects.filter(user=request.user)

        if not community_id:
            community_id = get_active_community_id_for_user(request.user)

        if community_id:
            regs_qs = regs_qs.filter(event__community_id=community_id)

        event_ids = (
            regs_qs
            .values_list("event_id", flat=True)
            .distinct()
        )

        announcements = (
            Announcement.objects
            .select_related("event", "posted_by")
            .filter(event_id__in=event_ids)
            .order_by("-created_at")
        )

        serializer = event_serializers.AnnouncementSerializer(announcements, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class MyPastEventsView(APIView):
    """
    GET /api/v1/events/me/past/
    Returns past events the current user is registered for,
    enriched with registration, attendance, certificate, and feedback info.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        now = timezone.now()

        regs = (
            EventRegistration.objects
            .select_related("event", "event__organizer")
            .select_related("attendance")
            .select_related("certificate")
            .filter(
                user=request.user,
                event__start_time__lt=now,
            )
        )

        community_id = (
            request.query_params.get("community_id")
            or request.headers.get("X-Community-ID")
        )
        if not community_id:
            community_id = get_active_community_id_for_user(request.user)

        if community_id:
            regs = regs.filter(event__community_id=community_id)

        regs = regs.order_by("-event__start_time")

        event_ids = [reg.event_id for reg in regs]
        feedback_map = {
            fb.event_id: fb
            for fb in EventFeedback.objects.filter(
                event_id__in=event_ids,
                user=request.user,
            )
        }

        enriched = []
        for reg in regs:
            event = reg.event
            attendance = getattr(reg, "attendance", None)
            certificate = getattr(reg, "certificate", None)
            feedback = feedback_map.get(event.id)

            event_data = event_serializers.EventSerializer(event).data
            event_data["registration_id"] = reg.id

            event_data["attendance"] = {
                "checked_in": bool(attendance and attendance.check_in),
                "checked_out": bool(attendance and attendance.check_out),
            }

            cert_data = None
            if certificate:
                cert_data = event_serializers.CertificateSerializer(
                    certificate,
                    context={"request": request},
                    many=False,
                ).data
            event_data["certificate"] = cert_data

            feedback_block = {
                "given": feedback is not None,
                "rating": feedback.rating if feedback else None,
                "comment": feedback.comment if feedback else None,
            }

            can_give = feedback is None
            event_data["feedback"] = feedback_block
            event_data["can_give_feedback"] = can_give

            enriched.append(event_data)

        return Response(enriched, status=status.HTTP_200_OK)


class MyCertificatesView(APIView):
    """
    GET /api/v1/events/me/certificates/
    Returns certificates belonging to the current user.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        certs = (
            Certificate.objects
            .select_related("registration__event", "registration__user")
            .filter(registration__user=request.user)
        )

        community_id = (
            request.query_params.get("community_id")
            or request.headers.get("X-Community-ID")
        )
        if not community_id:
            community_id = get_active_community_id_for_user(request.user)

        if community_id:
            certs = certs.filter(registration__event__community_id=community_id)

        certs = certs.order_by("-issued_at")

        serializer = event_serializers.CertificateSerializer(
            certs,
            many=True,
            context={"request": request},
        )
        return Response(serializer.data, status=status.HTTP_200_OK)
class MyDashboardView(APIView):
    """
    GET /api/events/me/dashboard/

    Returns a compact dashboard for the current user:
    - upcoming_events: next events the user is involved in
    - past_events: recent past events the user was involved in
    - counts for quick summary
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        now = timezone.now()

        # Base: events where the user is organizer, registered, or team member
        base_events = Event.objects.filter(
            Q(organizer=user)
            | Q(eventregistration__user=user)
            | Q(team_members__user=user, team_members__is_active=True)
        ).distinct()

        upcoming_qs = base_events.filter(start_time__gte=now)
        past_qs = base_events.filter(end_time__lt=now)

        upcoming_events = upcoming_qs.order_by("start_time")[:10]
        past_events = past_qs.order_by("-start_time")[:10]

        upcoming_data = event_serializers.EventSerializer(upcoming_events, many=True).data
        past_data = event_serializers.EventSerializer(past_events, many=True).data

        data = {
            "upcoming_total": upcoming_qs.count(),
            "past_total": past_qs.count(),
            "upcoming_events": upcoming_data,
            "past_events": past_data,
        }
        return Response(data)
class OrganizerDashboardView(APIView):
    """
    GET /api/events/me/organizer-dashboard/

    Dashboard for users who manage events (organizer / elevated community role / host/co-host).
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        now = timezone.now()

        # If system-level elevated (global organizer/admin/superuser), show all events
        if user_is_system_admin(user):
            managed_events = Event.objects.all()
        else:
            # Events where user is:
            # - Event.organizer
            # - Elevated member in the event's community
            # - Event team member with host/co_host roles
            managed_events = Event.objects.filter(
                Q(organizer=user)
                | Q(
                    community__memberships__user=user,
                    community__memberships__role__in=[
                        CommunityMembership.ROLE_OWNER,
                        CommunityMembership.ROLE_ORGANIZER,
                        CommunityMembership.ROLE_ADMIN,
                    ],
                    community__memberships__is_active=True,
                )
                | Q(
                    team_members__user=user,
                    team_members__is_active=True,
                    team_members__role__in=[
                        EventTeamMember.ROLE_HOST,
                        EventTeamMember.ROLE_CO_HOST,
                    ],
                )
            ).distinct()

        upcoming_qs = managed_events.filter(start_time__gte=now)
        past_qs = managed_events.filter(end_time__lt=now)

        upcoming_events = upcoming_qs.order_by("start_time")[:20]
        past_events = past_qs.order_by("-start_time")[:20]

        upcoming_data = event_serializers.EventSerializer(upcoming_events, many=True).data
        past_data = event_serializers.EventSerializer(past_events, many=True).data

        data = {
            "managed_total": managed_events.count(),
            "upcoming_total": upcoming_qs.count(),
            "past_total": past_qs.count(),
            "upcoming_events": upcoming_data,
            "past_events": past_data,
        }
        return Response(data)


class EventFeedbackListView(APIView):
    """
    GET /api/v1/events/<event_id>/feedback/
    - Only event managers can view all feedback for an event.
    """
    permission_classes = [IsAuthenticated]
    throttle_classes = [CommunityEventCreateThrottle]

    def get(self, request, event_id):
        event = get_object_or_404(Event, pk=event_id)

        if not user_can_edit_event(request.user, event):
            return api_error(
                "Not allowed to view feedback for this event.",
                status.HTTP_403_FORBIDDEN,
            )

        feedback_qs = (
            EventFeedback.objects
            .select_related("user", "event")
            .filter(event=event)
            .order_by("-created_at")
        )

        serializer = event_serializers.EventFeedbackSerializer(feedback_qs, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class EventFeedbackStatsView(APIView):
    """
    GET /api/v1/events/<event_id>/feedback/stats/
    - Only event managers (same as analytics).
    """
    permission_classes = [IsAuthenticated]
    throttle_classes = [CommunityEventCreateThrottle]

    def get(self, request, event_id):
        event = get_object_or_404(Event, pk=event_id)

        if not user_can_view_event_analytics(request.user, event):
            return api_error(
                "Not allowed to view feedback stats for this event.",
                status.HTTP_403_FORBIDDEN,
            )

        qs = EventFeedback.objects.filter(event=event)

        agg = qs.aggregate(
            avg_rating=Avg("rating"),
            total=Count("id"),
        )

        dist = (
            qs.values("rating")
            .annotate(count=Count("id"))
            .order_by("-rating")
        )

        return Response(
            {
                "event": event.title,
                "average_rating": agg["avg_rating"],
                "total_feedback": agg["total"],
                "distribution": list(dist),
            },
            status=status.HTTP_200_OK,
        )

# -----------------------------
# Community-scoped event views
# -----------------------------
class CommunityOverviewView(APIView):
    """
    GET /api/v1/events/communities/<community_id>/overview/
    Returns community info + aggregated stats.
    Only owner / admin / organizer in that community can access.
    """
    permission_classes = [IsAuthenticated]
    throttle_classes = [CommunityEventCreateThrottle]
    def get(self, request, community_id):
        community = get_object_or_404(Community, pk=community_id, is_active=True)

        membership = CommunityMembership.objects.filter(
            community=community,
            user=request.user,
            is_active=True,
        ).first()

        if not membership or membership.role not in [
            CommunityMembership.ROLE_OWNER,
            CommunityMembership.ROLE_ORGANIZER,
            CommunityMembership.ROLE_ADMIN,
        ]:
            return Response({"error": "Not allowed"}, status=status.HTTP_403_FORBIDDEN)

        community_data = event_serializers.CommunitySerializer(community).data
        stats = get_community_stats(community)

        return Response(
            {
                "community": community_data,
                "stats": stats,
            },
            status=status.HTTP_200_OK,
        )


class CommunityEventsView(APIView):
    """
    GET /api/v1/events/communities/<community_id>/events/
    List all events in this community.
    Only members of the community can view; non-members get 403.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, community_id):
        community = get_object_or_404(Community, pk=community_id, is_active=True)

        membership_exists = CommunityMembership.objects.filter(
            community=community,
            user=request.user,
            is_active=True,
        ).exists()

        if not membership_exists:
            return Response({"error": "Not allowed"}, status=status.HTTP_403_FORBIDDEN)

        events_qs = (
            Event.objects
            .filter(community=community)
            .order_by("-start_time")
        )

        serializer = event_serializers.EventSerializer(events_qs, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class MyCommunitiesView(APIView):
    """
    GET /api/v1/events/me/communities/
    List communities the current user belongs to (memberships),
    including is_default flag.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        memberships = (
            CommunityMembership.objects
            .select_related("community")
            .filter(user=request.user, is_active=True)
            .order_by("community__name")
        )
        serializer = event_serializers.CommunityMembershipSerializer(memberships, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class SetActiveCommunityView(APIView):
    """
    POST /api/v1/events/me/communities/<community_id>/set_active/
    Sets this community as the user's active/default community.
    Requires the user to be a member of that community.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, community_id):
        community = get_object_or_404(Community, pk=community_id, is_active=True)

        membership = CommunityMembership.objects.filter(
            community=community,
            user=request.user,
            is_active=True,
        ).first()

        if not membership:
            return Response(
                {"error": "You are not a member of this community."},
                status=status.HTTP_403_FORBIDDEN,
            )

        (
            CommunityMembership.objects
            .filter(user=request.user, is_active=True, is_default=True)
            .exclude(pk=membership.pk)
            .update(is_default=False)
        )

        membership.is_default = True
        membership.last_active_at = timezone.now()
        membership.save(update_fields=["is_default", "last_active_at"])

        serializer = event_serializers.CommunityMembershipSerializer(membership)
        return Response(serializer.data, status=status.HTTP_200_OK)
from rest_framework.permissions import IsAdminUser  # optional, if you want strict

class DebugPermissionsView(APIView):
    """
    GET /api/events/debug/permissions/?event_id=<id>

    Dev-only helper to inspect permissions for the current user on a given event.
    """
    permission_classes = [IsAdminUser]  # you can tighten to [IsAdminUser] if you want

    def get(self, request):
        event_id = request.query_params.get("event_id")
        if not event_id:
            return Response({"error": "event_id is required"}, status=400)

        try:
            event = Event.objects.select_related("community").get(pk=event_id)
        except Event.DoesNotExist:
            return Response({"error": "Event not found"}, status=404)

        user = request.user

        can_edit = user_can_edit_event(user, event)
        can_manage_team = user_can_manage_event_team(user, event)
        can_manage_attendance = user_can_manage_event_attendance(user, event)
        is_sys_admin = user_is_system_admin(user)

        # Community membership info (if event has a community)
        community_info = None
        if event.community_id:
            memberships = CommunityMembership.objects.filter(
                user=user,
                community=event.community,
                is_active=True,
            )
            community_info = [
                {
                    "community_id": m.community_id,
                    "community_name": m.community.name,
                    "role": m.role,
                    "is_default": m.is_default,
                }
                for m in memberships
            ]

        # Event team roles for this event
        team_roles = [
            {
                "role": tm.role,
                "is_active": tm.is_active,
            }
            for tm in EventTeamMember.objects.filter(event=event, user=user)
        ]

        data = {
            "user": {
                "id": user.id,
                "username": user.username,
                "global_role": getattr(user, "role", None),
                "is_superuser": user.is_superuser,
            },
            "event": {
                "id": event.id,
                "title": event.title,
                "community_id": event.community_id,
                "community_name": event.community.name if event.community_id else None,
            },
            "permissions": {
                "is_system_admin": is_sys_admin,
                "can_edit_event": can_edit,
                "can_manage_event_team": can_manage_team,
                "can_manage_event_attendance": can_manage_attendance,
            },
            "community_memberships": community_info,
            "event_team_roles": team_roles,
        }
        return Response(data)


# -----------------------------
# Event team management
# -----------------------------
class EventTeamMemberListCreateView(APIView):
    """
    GET: List team members for an event.
    POST: Add a new team member (host / co-host / volunteer).
    Only community managers (owner/admin/organizer) can modify.
    """
    permission_classes = [IsAuthenticated]

    def get_event(self, event_id):
        return get_object_or_404(Event, id=event_id)

    def get(self, request, event_id):
        event = self.get_event(event_id)

        if not user_can_manage_event_team(request.user, event):
            return Response(
                {"detail": "You do not have permission to view the team for this event."},
                status=status.HTTP_403_FORBIDDEN,
            )

        team_members = (
            EventTeamMember.objects.filter(event=event, is_active=True)
            .select_related("user")
            .order_by("added_at")
        )
        serializer = EventTeamMemberSerializer(team_members, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request, event_id):
        event = self.get_event(event_id)

        if not user_can_manage_event_team(request.user, event):
            return Response(
                {"detail": "You do not have permission to manage the team for this event."},
                status=status.HTTP_403_FORBIDDEN,
            )

        user_id = request.data.get("user_id")
        role = request.data.get("role")

        if not user_id or not role:
            return Response(
                {"detail": "user_id and role are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        valid_roles = {choice[0] for choice in EventTeamMember.ROLE_CHOICES}
        if role not in valid_roles:
            return Response(
                {"detail": f"Invalid role. Valid roles: {', '.join(valid_roles)}"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = get_object_or_404(User, id=user_id)

        if hasattr(event, "community") and event.community is not None:
            if not CommunityMembership.objects.filter(
                community=event.community,
                user=user,
                is_active=True,
            ).exists():
                return Response(
                    {"detail": "User is not a member of this event's community."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        member, created = EventTeamMember.objects.get_or_create(
            event=event,
            user=user,
            defaults={"role": role, "is_active": True},
        )

        if not created:
            member.role = role
            member.is_active = True
            member.save(update_fields=["role", "is_active"])

        serializer = EventTeamMemberSerializer(member)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class EventTeamMemberDetailView(APIView):
    """
    PATCH: Change role of a team member.
    DELETE: Remove a team member from the event.
    """
    permission_classes = [IsAuthenticated]

    def get_member(self, event_id, member_id):
        event = get_object_or_404(Event, id=event_id)
        member = get_object_or_404(EventTeamMember, id=member_id, event=event)
        return event, member

    def patch(self, request, event_id, member_id):
        event, member = self.get_member(event_id, member_id)

        if not user_can_manage_event_team(request.user, event):
            return Response(
                {"detail": "You do not have permission to manage the team for this event."},
                status=status.HTTP_403_FORBIDDEN,
            )

        new_role = request.data.get("role")
        if not new_role:
            return Response(
                {"detail": "role is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        valid_roles = {choice[0] for choice in EventTeamMember.ROLE_CHOICES}
        if new_role not in valid_roles:
            return Response(
                {"detail": f"Invalid role. Valid roles: {', '.join(valid_roles)}"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        member.role = new_role
        member.save(update_fields=["role"])

        serializer = EventTeamMemberSerializer(member)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def delete(self, request, event_id, member_id):
        event, member = self.get_member(event_id, member_id)

        if not user_can_manage_event_team(request.user, event):
            return Response(
                {"detail": "You do not have permission to manage the team for this event."},
                status=status.HTTP_403_FORBIDDEN,
            )

        member.is_active = False
        member.save(update_fields=["is_active"])

        return Response(status=status.HTTP_204_NO_CONTENT)
from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import EventRegistration, Certificate
from core.models import CommunityMembership, Community
from .serializers import (
    CommunitySerializer,
    CommunityMembershipSerializer,
)


class ActiveContextView(APIView):
    """
    GET /api/events/me/active-context/

    Returns a compact snapshot for frontend UI:
    - active community details + branding
    - membership info
    - basic stats (upcoming/past events, certificates)
    - useful shortcut URLs (for frontend to consume or ignore)
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        now = timezone.now()

        # 1) Determine active community id
        #    priority: query param > header > stored default
        community_id = (
            request.query_params.get("community_id")
            or request.headers.get("X-Community-ID")
        )
        if not community_id:
            community_id = get_active_community_id_for_user(user)

        active_membership = None
        active_community = None

        if community_id:
            active_membership = (
                CommunityMembership.objects
                .select_related("community")
                .filter(
                    user=user,
                    community_id=community_id,
                    is_active=True,
                )
                .first()
            )
            if active_membership:
                active_community = active_membership.community

        # 2) Serialize community + membership
        community_data = None
        membership_data = None

        if active_community:
            community_data = CommunitySerializer(
                active_community,
                context={"request": request},
            ).data

        if active_membership:
            membership_data = CommunityMembershipSerializer(active_membership).data

        # 3) Compute basic stats scoped to active community (or global if none)
       # 3) Compute basic stats scoped to active community (or global if none)
        regs = EventRegistration.objects.filter(user=user)
        certs = Certificate.objects.filter(registration__user=user)

        if community_id and active_community:
            regs = regs.filter(event__community_id=active_community.id)
            certs = certs.filter(registration__event__community_id=active_community.id)

        upcoming_count = regs.filter(event__end_time__gte=now).count()
        past_count = regs.filter(event__start_time__lt=now).count()
        cert_count = certs.count()

        # 4) Suggest useful API shortcuts for frontend
        cid_param = f"?community_id={active_community.id}" if active_community else ""

        shortcuts = [
            {
                "name": "My upcoming events",
                "type": "list",
                "endpoint": f"/api/events/me/upcoming/{cid_param}",
            },
            {
                "name": "My past events",
                "type": "list",
                "endpoint": f"/api/events/me/past/{cid_param}",
            },
            {
                "name": "My certificates",
                "type": "list",
                "endpoint": f"/api/events/me/certificates/{cid_param}",
            },
            {
                "name": "My announcements",
                "type": "list",
                "endpoint": f"/api/events/me/announcements/{cid_param}",
            },
            {
                "name": "My communities",
                "type": "list",
                "endpoint": "/api/events/me/communities/",
            },
        ]

        return Response(
            {
                "active_community": community_data,
                "membership": membership_data,
                "stats": {
                    "upcoming_events": upcoming_count,
                    "past_events": past_count,
                    "certificates": cert_count,
                },
                "shortcuts": shortcuts,
            }
        )

from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from events.models import Event, EventRegistration
from core.models import CommunityMembership
def is_member(user, community):
    return CommunityMembership.objects.filter(
        user=user,
        community=community,
        is_active=True
    ).exists()
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework_simplejwt.authentication import JWTAuthentication

class EventRegistrationStatusView(APIView):
    authentication_classes = [
        JWTAuthentication,
        SessionAuthentication,
        BasicAuthentication,
    ]
    permission_classes = [IsAuthenticated]

    def get(self, request, event_id):
        reg = EventRegistration.objects.filter(
            event_id=event_id,
            user=request.user
        ).first()

        if not reg:
            return Response({"registered": False}, status=200)

        return Response({
            "registered": True,
            "registration_id": reg.id,
        }, status=200)
