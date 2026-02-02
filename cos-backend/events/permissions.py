from rest_framework.permissions import BasePermission, SAFE_METHODS
from core.models import Community, CommunityMembership
from .models import EventTeamMember


# ---- Helper functions -------------------------------------------------


def is_global_organizer_or_admin(user) -> bool:
    """
    Global role check: user.role in ('organizer', 'admin') OR superuser.
    """
    if not user or not user.is_authenticated:
        return False

    # superuser always allowed for management operations
    if getattr(user, "is_superuser", False):
        return True

    role = getattr(user, "role", None)
    return role in ("organizer", "admin")


ELEVATED_COMMUNITY_ROLES = [
    CommunityMembership.ROLE_OWNER,
    CommunityMembership.ROLE_ADMIN,
    CommunityMembership.ROLE_ORGANIZER,
]


def is_community_elevated(user, community) -> bool:
    """
    Check if user has an elevated role in a given community.
    (owner / admin / organizer)
    """
    if not user or not user.is_authenticated or community is None:
        return False

    return CommunityMembership.objects.filter(
        user=user,
        community=community,
        role__in=ELEVATED_COMMUNITY_ROLES,
        is_active=True,
    ).exists()


def is_event_team(user, event) -> bool:
    """
    Check if user is part of the event team (host / co_host / volunteer).
    """
    if not user or not user.is_authenticated or event is None:
        return False

    return EventTeamMember.objects.filter(
        event=event,
        user=user,
        is_active=True,
    ).exists()


# ---- Permission classes -----------------------------------------------


class IsEventManager(BasePermission):
    """
    For event-scoped management endpoints:
    - Anyone can read (SAFE methods) by default (can tighten later).
    - Write operations require the user to be an 'event manager', defined as:
        * superuser
        * global role organizer/admin
        * elevated community role (owner/admin/organizer) for the event's community
        * event.organizer
        * EventTeamMember (host/co_host/volunteer) for that event
    """

    def has_permission(self, request, view):
        # Allow safe methods at the "list" level (e.g. GET /events/)
        if request.method in SAFE_METHODS:
            return True

        # For non-object actions (POST, etc.), require at least a global organizer/admin
        if not request.user or not request.user.is_authenticated:
            return False

        # You can later tighten this by reading community from request.data if needed.
        return is_global_organizer_or_admin(request.user)

    def has_object_permission(self, request, view, obj):
        # Read-only on object level is allowed for everyone who passed has_permission
        if request.method in SAFE_METHODS:
            return True

        user = request.user
        if not user or not user.is_authenticated:
            return False

        # Try to resolve event and community from the object
        event = getattr(obj, "event", None)
        community = getattr(obj, "community", None)

        # If the object itself is a Community, treat it as the community
        if isinstance(obj, Community) and community is None:
            community = obj

        # If we found an event but no community, try to read community from it
        if event is not None and community is None:
            community = getattr(event, "community", None)

        # Global roles first
        if is_global_organizer_or_admin(user):
            return True

        # If object is an Event (or has event field), allow event.organizer or team members
        if event is not None:
            # If the object *is* the event, setattr for convenience
            real_event = event
        else:
            # Maybe the object itself is an Event
            real_event = getattr(obj, "event", None)
            if real_event is None and hasattr(obj, "id") and hasattr(obj, "title"):
                # Weak heuristic: looks like an Event model
                real_event = obj

        if real_event is not None:
            # event.organizer
            if getattr(real_event, "organizer_id", None) == user.id:
                return True

            # event team
            if is_event_team(user, real_event):
                return True

            # community membership (via event.community)
            community = community or getattr(real_event, "community", None)

        # Community-level elevated roles
        if community is not None and is_community_elevated(user, community):
            return True

        return False


class IsCommunityManager(BasePermission):
    """
    For community management endpoints (members, overview edits, etc.):
    - SAFE methods allowed for everyone (or you can later tighten).
    - Write operations: require elevated community role OR global organizer/admin/superuser.
    """

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True

        if not request.user or not request.user.is_authenticated:
            return False

        # Detailed check will happen in has_object_permission
        return True

    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True

        user = request.user
        if not user or not user.is_authenticated:
            return False

        # Resolve community from object:
        # - if obj is a Community, use it
        # - else, try obj.community
        community = None
        if isinstance(obj, Community):
            community = obj
        else:
            community = getattr(obj, "community", None)

        # Global elevated roles
        if is_global_organizer_or_admin(user):
            return True

        # Community-level elevated roles
        if community is not None and is_community_elevated(user, community):
            return True

        return False
