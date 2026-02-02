from django.db import models
from django.conf import settings
from django.utils import timezone
import secrets

class Announcement(models.Model):
    organizer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="core_announcements",
    )
    # Use string reference to avoid importing Event here
    event = models.ForeignKey(
        "events.Event",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="core_announcements",
    )
    title = models.CharField(max_length=255)
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["created_at"], name="core_announcement_created_idx"),
        ]

    def __str__(self):
        return self.title


class FeedItem(models.Model):
    FEED_TYPE_CHOICES = (
        ("event", "Event"),
        ("announcement", "Announcement"),
        ("certificate", "Certificate"),
        ("system", "System Message"),
    )

    type = models.CharField(max_length=20, choices=FEED_TYPE_CHOICES)
    created_at = models.DateTimeField(auto_now_add=True)

    # Linked models — use string references to avoid imports & circular issues
    event = models.ForeignKey(
        "events.Event",
        null=True,
        blank=True,
        on_delete=models.CASCADE,
        related_name="feed_items",
    )
    announcement = models.ForeignKey(
        "core.Announcement",
        null=True,
        blank=True,
        on_delete=models.CASCADE,
        related_name="feed_items",
    )
    certificate = models.ForeignKey(
        "events.Certificate",
        null=True,
        blank=True,
        on_delete=models.CASCADE,
        related_name="feed_items",
    )

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["created_at"], name="feeditem_created_idx"),
            models.Index(fields=["type"], name="feeditem_type_idx"),
        ]

    def __str__(self):
        return f"{self.type} - {self.created_at}"


class Community(models.Model):
    """
    A community / organization / club inside COS.
    Events and other modules can be scoped to a community.
    """
    name = models.CharField(max_length=255, unique=True)
    slug = models.SlugField(max_length=255, unique=True)
    description = models.TextField(blank=True)

    # 🔹 Branding fields
    logo = models.ImageField(
        upload_to="communities/logos/",
        null=True,
        blank=True,
        help_text="Community logo used in UI & certificates",
    )
    primary_color = models.CharField(
        max_length=7,
        blank=True,
        help_text="Primary HEX color (e.g. #FF5733)",
    )
    certificate_template = models.ImageField(
        upload_to="communities/cert_templates/",
        null=True,
        blank=True,
        help_text="Optional certificate background/template image",
    )

    is_active = models.BooleanField(default=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        related_name="communities_created",
        null=True,
        blank=True,
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]
        indexes = [
            models.Index(fields=["slug"], name="community_slug_idx"),
        ]

    def __str__(self):
        return self.name


class CommunityMembership(models.Model):
    """
    Per-community role for a user.
    A user can have different roles in different communities.
    """
    ROLE_OWNER = "owner"
    ROLE_ORGANIZER = "organizer"
    ROLE_MEMBER = "member"
    ROLE_ADMIN = "admin"

    ROLE_CHOICES = [
        (ROLE_OWNER, "Owner"),
        (ROLE_ORGANIZER, "Organizer"),
        (ROLE_MEMBER, "Member"),
        (ROLE_ADMIN, "Admin"),
    ]

    community = models.ForeignKey(
        Community,
        on_delete=models.CASCADE,
        related_name="memberships",
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="community_memberships",
    )
    role = models.CharField(max_length=32, choices=ROLE_CHOICES, default=ROLE_MEMBER)
    is_active = models.BooleanField(default=True)

    # 🔹 NEW: active / default context for this user
    is_default = models.BooleanField(
        default=False,
        help_text="If True, this is the user's active/default community.",
    )
    last_active_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="Last time this community was set as active for the user.",
    )

    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("community", "user")
        indexes = [
            models.Index(
                fields=["community", "role"],
                name="membership_community_role_idx",
            ),
            models.Index(
                fields=["user", "is_default"],
                name="membership_user_default_idx",
            ),
        ]

    def __str__(self):
        return f"{self.user.username} @ {self.community.name} ({self.role})"
class CommunityInvite(models.Model):
    """
    Invite tokens to join a community.
    A user with a valid token can join with the given role (usually 'member').
    """

    community = models.ForeignKey(
        Community,
        on_delete=models.CASCADE,
        related_name="invites",
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="created_community_invites",
    )
    token = models.CharField(
        max_length=64,
        unique=True,
        db_index=True,
        help_text="Opaque token used to join this community via invite.",
    )

    # Role granted to the joining user (default: member)
    role = models.CharField(
        max_length=32,
        default=CommunityMembership.ROLE_MEMBER,
        help_text="Role the joining user will receive.",
    )

    max_uses = models.PositiveIntegerField(
        null=True,
        blank=True,
        help_text="Maximum number of times this invite can be used. Null = unlimited.",
    )
    used_count = models.PositiveIntegerField(default=0)
    expires_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="If set, invite becomes invalid after this time.",
    )

    is_active = models.BooleanField(
        default=True,
        help_text="If false, invite cannot be used even if not expired.",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["token"], name="community_invite_token_idx"),
        ]

    def __str__(self):
        return f"Invite for {self.community.name} ({self.token[:8]}...)"

    @classmethod
    def generate_token(cls) -> str:
        """
        Generate a random, URL-safe token.
        """
        return secrets.token_urlsafe(32)[:64]

    def is_valid_now(self) -> bool:
        """
        Check if this invite is currently usable.
        """
        if not self.is_active:
            return False

        if self.expires_at and timezone.now() > self.expires_at:
            return False

        if self.max_uses is not None and self.used_count >= self.max_uses:
            return False

        return True

    def mark_used(self, save: bool = True):
        """
        Increment used_count and deactivate if max_uses reached.
        """
        self.used_count += 1
        if self.max_uses is not None and self.used_count >= self.max_uses:
            self.is_active = False

        if save:
            self.save(update_fields=["used_count", "is_active"])
