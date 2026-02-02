from django.urls import path
from .views import (
    CommunityJoinView,
    FeedListView,
    AnnouncementCreateView,
    AnnouncementListView,
    CommunityInviteGenerateView,
    CommunityJoinByTokenView,
    CommunityMemberListView,
    CommunityMemberDetailView,
    CommunityOwnershipTransferView,
)
from notifications.views import MyNotificationsView


urlpatterns = [
    path(
    "<int:community_id>/join/",
    CommunityJoinView.as_view(),
    name="community-join",
    ),
    path("feed/", FeedListView.as_view(), name="feed-list"),
    path("announcements/", AnnouncementListView.as_view(), name="announcement-list"),
    path("announcements/create/", AnnouncementCreateView.as_view(), name="announcement-create"),

    path(
        "communities/<int:community_id>/invite/generate/",
        CommunityInviteGenerateView.as_view(),
        name="community-invite-generate",
    ),
    path(
        "communities/join/<str:token>/",
        CommunityJoinByTokenView.as_view(),
        name="community-join-by-token",
    ),
    path(
        "communities/<int:community_id>/members/",
        CommunityMemberListView.as_view(),
        name="community-member-list",
    ),
    path(
        "communities/<int:community_id>/members/<int:membership_id>/",
        CommunityMemberDetailView.as_view(),
        name="community-member-detail",
    ),
    path(
        "communities/<int:community_id>/transfer-ownership/",
        CommunityOwnershipTransferView.as_view(),
        name="community-transfer-ownership",
    ),
    path("notifications/me/", MyNotificationsView.as_view(), name="my-notifications"),

]
