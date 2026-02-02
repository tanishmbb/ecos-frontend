from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from .models import FeedItem, Announcement
from .serializers import FeedSerializer, AnnouncementSerializer
from rest_framework.exceptions import ValidationError

from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.exceptions import ValidationError
from .models import FeedItem, Announcement, Community, CommunityMembership, CommunityInvite
from .serializers import FeedSerializer, AnnouncementSerializer, CommunityInviteSerializer,CommunityMembershipSerializer

# -----------------------------
# FEED — Unified Feed System
# -----------------------------
def user_can_manage_community(user, community) -> bool:
    """
    Check if the user has a management role in the given community.
    Used for invite generation, etc.
    """
    if not user.is_authenticated:
        return False

    try:
        membership = CommunityMembership.objects.get(
            community=community,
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

class FeedListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        feed = FeedItem.objects.all().order_by('-created_at')[:50]
        serializer = FeedSerializer(feed, many=True)
        return Response(serializer.data)


# -----------------------------
# ANNOUNCEMENT CREATION
# -----------------------------
class AnnouncementCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        # Only organizers or admins can create announcements
        if request.user.role not in ["organizer", "admin"]:
            return Response({"error": "Only organizers can post announcements"}, status=403)

        serializer = AnnouncementSerializer(data=request.data)
        if serializer.is_valid():
            announcement = serializer.save(organizer=request.user)

            # Add to feed
            FeedItem.objects.create(
                type='announcement',
                announcement=announcement
            )

            return Response(AnnouncementSerializer(announcement).data, status=201)

        return Response(serializer.errors, status=400)


# -----------------------------
# ANNOUNCEMENT LIST (ADMIN/DEBUG)
# -----------------------------
class AnnouncementListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        announcements = Announcement.objects.all().order_by('-created_at')
        serializer = AnnouncementSerializer(announcements, many=True)
        return Response(serializer.data)
class CommunityInviteGenerateView(APIView):
    """
    POST: Generate a new invite for a community.
    Only owner/admin/organizer of that community can do this.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, community_id):
        community = get_object_or_404(Community, id=community_id)

        if not user_can_manage_community(request.user, community):
            return Response(
                {"detail": "You do not have permission to generate invites for this community."},
                status=status.HTTP_403_FORBIDDEN,
            )

        role = request.data.get("role", CommunityMembership.ROLE_MEMBER)
        max_uses = request.data.get("max_uses")
        expires_at = request.data.get("expires_at")  # ISO datetime string or null

        invite = CommunityInvite(
            community=community,
            created_by=request.user,
            token=CommunityInvite.generate_token(),
            role=role,
        )

        # max_uses (optional)
        if max_uses not in (None, ""):
            try:
                invite.max_uses = int(max_uses)
            except (TypeError, ValueError):
                return Response(
                    {"detail": "max_uses must be an integer or null."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        # expires_at (optional, ISO)
        if expires_at:
            from django.utils.dateparse import parse_datetime

            dt = parse_datetime(expires_at)
            if not dt:
                return Response(
                    {"detail": "Invalid expires_at datetime format."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            invite.expires_at = dt

        invite.save()

        serializer = CommunityInviteSerializer(invite, context={"request": request})
        return Response(serializer.data, status=status.HTTP_201_CREATED)
class CommunityJoinByTokenView(APIView):
    """
    POST: Join a community using an invite token.
    User must be authenticated.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, token):
        invite = get_object_or_404(CommunityInvite, token=token)

        if not invite.is_valid_now():
            raise ValidationError({"detail": "Invite is invalid or has expired."})

        community = invite.community
        user = request.user

        membership, created = CommunityMembership.objects.get_or_create(
            community=community,
            user=user,
            defaults={"role": invite.role},
        )

        # If already a member, we keep their current role for now
        # (later we could implement role upgrade logic)

        invite.mark_used(save=True)

        return Response(
            {
                "detail": "Joined community successfully." if created else "Already a member of this community.",
                "community_id": community.id,
                "community_name": community.name,
                "membership_role": membership.role,
                "already_member": not created,
            },
            status=status.HTTP_200_OK,
        )
class CommunityMemberListView(APIView):
    """
    GET: List all members of a community with their roles.
    Only community managers (owner/admin/organizer) can see full list.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, community_id):
        community = get_object_or_404(Community, id=community_id)

        if not user_can_manage_community(request.user, community):
            return Response(
                {"detail": "You do not have permission to view members of this community."},
                status=status.HTTP_403_FORBIDDEN,
            )

        memberships = (
            CommunityMembership.objects.filter(community=community, is_active=True)
            .select_related("user")
            .order_by("joined_at")
        )
        serializer = CommunityMembershipSerializer(memberships, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
class CommunityMemberDetailView(APIView):
    """
    PATCH: Change a member's role (except owner).
    DELETE: Remove a member from the community (except owner).
    """
    permission_classes = [IsAuthenticated]

    def get_membership(self, community_id, membership_id):
        community = get_object_or_404(Community, id=community_id)
        membership = get_object_or_404(
            CommunityMembership,
            id=membership_id,
            community=community,
        )
        return community, membership

    def patch(self, request, community_id, membership_id):
        community, membership = self.get_membership(community_id, membership_id)

        if not user_can_manage_community(request.user, community):
            return Response(
                {"detail": "You do not have permission to manage members of this community."},
                status=status.HTTP_403_FORBIDDEN,
            )

        # Prevent editing the owner here – use transfer ownership instead.
        if membership.role == CommunityMembership.ROLE_OWNER:
            return Response(
                {"detail": "Use the ownership transfer endpoint to change the owner."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        new_role = request.data.get("role")
        valid_roles = {choice[0] for choice in CommunityMembership.ROLE_CHOICES}

        if new_role not in valid_roles:
            return Response(
                {"detail": f"Invalid role. Valid roles: {', '.join(valid_roles)}"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if new_role == CommunityMembership.ROLE_OWNER:
            return Response(
                {"detail": "Cannot set owner role here. Use the ownership transfer endpoint."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        membership.role = new_role
        membership.save(update_fields=["role"])

        serializer = CommunityMembershipSerializer(membership)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def delete(self, request, community_id, membership_id):
        community, membership = self.get_membership(community_id, membership_id)

        if not user_can_manage_community(request.user, community):
            return Response(
                {"detail": "You do not have permission to remove members from this community."},
                status=status.HTTP_403_FORBIDDEN,
            )

        # Prevent deleting the owner membership
        if membership.role == CommunityMembership.ROLE_OWNER:
            return Response(
                {"detail": "Cannot remove the owner from the community. Transfer ownership first."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        membership.is_active = False
        membership.save(update_fields=["is_active"])

        return Response(status=status.HTTP_204_NO_CONTENT)
class CommunityOwnershipTransferView(APIView):
    """
    POST: Transfer ownership of a community to another active member.
    Only the current owner can do this.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, community_id):
        community = get_object_or_404(Community, id=community_id)

        # Ensure the caller is the current owner
        try:
            current_owner_membership = CommunityMembership.objects.get(
                community=community,
                user=request.user,
                is_active=True,
            )
        except CommunityMembership.DoesNotExist:
            return Response(
                {"detail": "You are not a member of this community."},
                status=status.HTTP_403_FORBIDDEN,
            )

        if current_owner_membership.role != CommunityMembership.ROLE_OWNER:
            return Response(
                {"detail": "Only the current owner can transfer ownership."},
                status=status.HTTP_403_FORBIDDEN,
            )

        new_owner_membership_id = request.data.get("new_owner_membership_id")
        if not new_owner_membership_id:
            return Response(
                {"detail": "new_owner_membership_id is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            new_owner_membership = CommunityMembership.objects.get(
                id=new_owner_membership_id,
                community=community,
                is_active=True,
            )
        except CommunityMembership.DoesNotExist:
            return Response(
                {"detail": "Target membership not found or not active in this community."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Do not allow transferring to self (no-op)
        if new_owner_membership.id == current_owner_membership.id:
            return Response(
                {"detail": "You are already the owner of this community."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Perform transfer:
        # - current owner becomes admin (or organizer if you prefer)
        # - new member becomes owner
        current_owner_membership.role = CommunityMembership.ROLE_ADMIN
        new_owner_membership.role = CommunityMembership.ROLE_OWNER

        current_owner_membership.save(update_fields=["role"])
        new_owner_membership.save(update_fields=["role"])

        return Response(
            {
                "detail": "Ownership transferred successfully.",
                "community_id": community.id,
                "old_owner_user_id": current_owner_membership.user_id,
                "new_owner_user_id": new_owner_membership.user_id,
            },
            status=status.HTTP_200_OK,
        )
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from django.db import connections
from django.db.utils import OperationalError
from django.conf import settings
import time


class HealthCheckView(APIView):
    """
    Lightweight health endpoint for uptime checks.
    - Checks DB connectivity
    - Returns env and simple latency
    """
    permission_classes = [AllowAny]
    authentication_classes = []  # public endpoint

    def get(self, request, *args, **kwargs):
        start = time.time()

        db_ok = True
        try:
            connections["default"].cursor()
        except OperationalError:
            db_ok = False

        duration_ms = int((time.time() - start) * 1000)

        return Response(
            {
                "status": "ok" if db_ok else "degraded",
                "db": db_ok,
                "env": getattr(settings, "ENV", "unknown"),
                "latency_ms": duration_ms,
            }
        )
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from .models import Community, CommunityMembership

class CommunityJoinView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, community_id):
        community = Community.objects.get(id=community_id, is_active=True)

        membership, created = CommunityMembership.objects.get_or_create(
            user=request.user,
            community=community,
            defaults={
                "role": CommunityMembership.ROLE_MEMBER,
                "is_active": True,
            },
        )

        return Response(
            {
                "joined": created,
                "community_id": community.id,
                "role": membership.role,
            },
            status=status.HTTP_200_OK,
        )
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

