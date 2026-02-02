from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as DjangoUserAdmin
from .models import User


@admin.register(User)
class UserAdmin(DjangoUserAdmin):
    fieldsets = DjangoUserAdmin.fieldsets + (
        ('COS Extra Fields', {
            'fields': ('role', 'phone', 'bio', 'profile_picture', 'verified', 'points'),
        }),
    )
    list_display = ('id','username', 'email', 'role', 'verified', 'is_active', 'is_staff')
    list_filter = ('role', 'verified', 'is_active', 'is_staff')

