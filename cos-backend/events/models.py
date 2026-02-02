from django.db import models
from django.conf import settings
import uuid
from django.db import models
from django.conf import settings
import uuid

from core.models import Community

class Event(models.Model):
    STATUS_DRAFT = "draft"
    STATUS_PENDING = "pending"
    STATUS_APPROVED = "approved"
    STATUS_REJECTED = "rejected"

    STATUS_CHOICES = [
        (STATUS_DRAFT, "Draft"),
        (STATUS_PENDING, "Pending"),
        (STATUS_APPROVED, "Approved"),
        (STATUS_REJECTED, "Rejected"),
    ]

    community = models.ForeignKey(
        Community,
        on_delete=models.CASCADE,
        related_name="events",
        null=True,
        blank=True,
    )
    organizer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='organized_events'
    )
    title = models.CharField(max_length=255)
    description = models.TextField()
    start_time = models.DateTimeField()
    end_time = models.DateTimeField()
    capacity = models.PositiveIntegerField(default=0)
    venue = models.CharField(max_length=255, blank=True, null=True)
    banner = models.CharField(max_length=1024, blank=True, null=True)
    is_public = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title
    status = models.CharField(
        max_length=32,
        choices=STATUS_CHOICES,
        default=STATUS_APPROVED,  # or STATUS_PENDING if you want stricter default
    )


    class Meta:
        indexes = [
            models.Index(
                fields=['organizer', 'start_time'],
                name='event_org_start_idx',
            ),
            models.Index(
                fields=['start_time'],
                name='event_start_idx',
            ),
            models.Index(
                fields=['created_at'],
                name='event_created_idx',
            ),
        ]



class EventRegistration(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    event = models.ForeignKey(Event, on_delete=models.CASCADE)
    registered_at = models.DateTimeField(auto_now_add=True)
    approved = models.BooleanField(default=True)

    class Meta:
        unique_together = ('user', 'event')
        indexes = [
            # List registrations for an event ordered by time
            models.Index(
                fields=['event', 'registered_at'],
                name='reg_event_registered_idx',
            ),
            # Find registrations for a user in a specific event
            models.Index(
                fields=['user', 'event'],
                name='reg_user_event_idx',
            ),
        ]


class EventAttendance(models.Model):
    registration = models.OneToOneField(
        EventRegistration,
        on_delete=models.CASCADE,
        related_name='attendance'
    )
    check_in = models.DateTimeField(blank=True, null=True)
    check_out = models.DateTimeField(blank=True, null=True)
    # We look this up directly in ScanQRView, so make it unique + indexed
    qr_code = models.UUIDField(
        default=uuid.uuid4,
        editable=False,
        unique=True,
        db_index=True,
    )

    def __str__(self):
        return f"{self.registration.user.username} - {self.registration.event.title}"

    class Meta:
        indexes = [
            models.Index(
                fields=['qr_code'],
                name='att_qr_code_idx',
            ),
            models.Index(
                fields=['registration'],
                name='att_registration_idx',
            ),
        ]


class Certificate(models.Model):
    registration = models.OneToOneField(EventRegistration, on_delete=models.CASCADE)
    issued_at = models.DateTimeField(auto_now_add=True)
    pdf = models.FileField(upload_to='certificates/', null=True, blank=True)
    # Unique token is used in verify endpoint; ensure it’s indexed
    cert_token = models.CharField(
        max_length=128,
        unique=True,
        null=True,
        blank=True,
        db_index=True,
    )

    def __str__(self):
        return f"Certificate - {self.registration.user.username} - {self.registration.event.title}"

    class Meta:
        indexes = [
            models.Index(
                fields=['registration'],
                name='cert_registration_idx',
            ),
        ]
class ScanLog(models.Model):
    """
    Audit log for QR scans.
    Stores who scanned, what QR, which event/registration (if known),
    IP address, action type, and timestamp.
    """
    ACTION_CHECK_IN = "check_in"
    ACTION_CHECK_OUT = "check_out"
    ACTION_INVALID_QR = "invalid_qr"
    ACTION_UNAUTHORIZED = "unauthorized"
    ACTION_ALREADY_COMPLETED = "already_completed"

    ACTION_CHOICES = [
        (ACTION_CHECK_IN, "Check-in"),
        (ACTION_CHECK_OUT, "Check-out"),
        (ACTION_INVALID_QR, "Invalid QR"),
        (ACTION_UNAUTHORIZED, "Unauthorized"),
        (ACTION_ALREADY_COMPLETED, "Already completed"),
    ]

    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name="scan_logs",
        null=True,
        blank=True,
    )
    registration = models.ForeignKey(
        EventRegistration,
        on_delete=models.SET_NULL,
        related_name="scan_logs",
        null=True,
        blank=True,
    )
    scanned_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        related_name="scan_logs",
        null=True,
        blank=True,
    )
    qr_code = models.CharField(max_length=128)
    ip_address = models.CharField(max_length=64, null=True, blank=True)
    action = models.CharField(max_length=32, choices=ACTION_CHOICES)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [
            models.Index(
                fields=["event", "created_at"],
                name="scanlog_event_created_idx",
            ),
            models.Index(
                fields=["qr_code"],
                name="scanlog_qrcode_idx",
            ),
            models.Index(
                fields=["action", "created_at"],
                name="scanlog_action_created_idx",
            ),
        ]

    def __str__(self):
        return f"{self.scanned_by} - {self.qr_code} - {self.action}"
class Announcement(models.Model):
    """
    Announcements made for a specific event.
    Only organizers/admin can create.
    Visible to registrants of that event (and organizer/admin).
    """
    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name="announcements",
    )
    posted_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        related_name="event_announcements",
        null=True,
        blank=True,
    )
    title = models.CharField(max_length=255)
    body = models.TextField()
    is_important = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(
                fields=["event", "created_at"],
                name="announcement_event_created_idx",
            ),
        ]

    def __str__(self):
        return f"{self.event.title} - {self.title}"
class EventFeedback(models.Model):
    """
    Feedback from attendees for an event.
    Each user can give at most one feedback per event.
    """
    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name="feedbacks",
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="event_feedbacks",
    )
    rating = models.PositiveSmallIntegerField()  # we'll enforce 1-5 in serializer
    comment = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ("event", "user")
        indexes = [
            models.Index(
                fields=["event", "created_at"],
                name="feedback_event_created_idx",
            ),
            models.Index(
                fields=["event", "rating"],
                name="feedback_event_rating_idx",
            ),
        ]
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.event.title} - {self.user.username} ({self.rating})"
class EventTeamMember(models.Model):
    """
    Per-event role assignments (host, co-host, volunteer).
    A user must belong to the same community as the event.
    """

    ROLE_HOST = "host"
    ROLE_CO_HOST = "co_host"
    ROLE_VOLUNTEER = "volunteer"

    ROLE_CHOICES = [
        (ROLE_HOST, "Host"),
        (ROLE_CO_HOST, "Co-host"),
        (ROLE_VOLUNTEER, "Volunteer"),
    ]

    event = models.ForeignKey(
        "events.Event",
        on_delete=models.CASCADE,
        related_name="team_members",
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="event_team_memberships",
    )
    role = models.CharField(max_length=32, choices=ROLE_CHOICES)
    is_active = models.BooleanField(default=True)
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("event", "user")
        indexes = [
            models.Index(fields=["event"], name="event_team_event_idx"),
            models.Index(fields=["user"], name="event_team_user_idx"),
            models.Index(fields=["role"], name="event_team_role_idx"),
        ]

    def __str__(self):
        return f"{self.user.username} - {self.role} @ {self.event}"
