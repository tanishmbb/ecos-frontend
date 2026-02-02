from django.urls import path
from .views import MeView, UpdateProfileView, UserDashboardView

urlpatterns = [
    path('me/', MeView.as_view()),
    path('update/', UpdateProfileView.as_view()),
    path('dashboard/', UserDashboardView.as_view()),
]
