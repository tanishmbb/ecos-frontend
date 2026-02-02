from django.contrib import admin
from .models import Event, EventRegistration, EventAttendance, Certificate


@admin.register(EventAttendance)
class EventAttendanceAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "registration",
        "qr_code",
        "check_in",
        "check_out",
    )

    search_fields = (
        "qr_code",
        "registration__user__email",
        "registration__user__username",
        "registration__event__title",
    )

    readonly_fields = ("qr_code",)

    list_filter = (
        "registration__event",
    )
@admin.register(EventRegistration)
class EventRegistrationAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "user",
        "event",
        "registered_at",
        "approved",
    )

    list_filter = ("event",)
    search_fields = ("user__email", "event__title")



@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ('title', 'organizer', 'start_time', 'end_time', 'created_at','id',)


@admin.register(Certificate)
class CertificateAdmin(admin.ModelAdmin):
    list_display = ('registration', 'issued_at', 'pdf')
