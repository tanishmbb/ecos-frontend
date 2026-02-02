// src/router/index.tsx

import { Routes, Route, Navigate } from "react-router-dom";

import HomePage from "@pages/HomePage";

import CommunitiesPage from "@pages/Communities";
import CommunityPublicPage from "@pages/CommunityPublic";
import JoinCommunityByInvitePage from "@pages/JoinCommunityByInvitePage";

import EventPublicPage from "@pages/EventPublic";
import AuthPage from "@pages/AuthPage";
import DashboardPage from "@pages/Dashboard";

import CertificatesPage from "@pages/certificates/CertificatesPage";
import VerifyCertificatePage from "@pages/certificates/VerifyCertificatePage";
import ProfilePage from "@pages/profile/ProfilePage";
import NotificationsPage from "@pages/NotificationsPage";

import ScrollToTop from "@components/ScrollToTop";
import AppShell from "@components/layout/AppShell";
import PublicLayout from "@components/layout/PublicLayout";
// AuthLayout removed (unused)
import UserLayout from "@components/layout/UserLayout";
import OrganizerLayout from "@components/layout/OrganizerLayout";
import DashboardLayout from "@components/layout/DashboardLayout";

import { RequireAuth } from "@auth/RequireAuth";
import { RequireCommunity } from "@community/RequireCommunity";

import OrganizerDashboard from "@pages/organizer/OrganizerDashboard";
import OrganizerAnalyticsPage from "@pages/organizer/OrganizerAnalytics";
import OrganizerEventsPage from "@pages/organizer/OrganizerEventsPage";
import OrganizerEventDetailPage from "@pages/organizer/OrganizerEventDetailPage";

import EventOverviewTab from "@pages/organizer/event-tabs/EventOverviewTab";
import EventRegistrationsTab from "@pages/organizer/event-tabs/EventRegistrationsTab";
import EventScanTab from "@pages/organizer/event-tabs/EventScanTab";
import EventAnalyticsTab from "@pages/organizer/event-tabs/EventAnalyticsTab";
import EventAnnouncementsTab from "@pages/organizer/event-tabs/EventAnnouncementsTab";
import EventCertificatesTab from "@pages/organizer/event-tabs/EventCertificatesTab";
import EventTeamTab from "@pages/organizer/event-tabs/EventTeamTab";
import EventFeedbackTab from "@pages/organizer/event-tabs/EventFeedbackTab";

import CreateEventPage from "@pages/organizer/event-tabs/CreateEventPage";

import CommunitySettingsPage from "@pages/organizer/CommunitySettingsPage";
import CommunityMembersPage from "@pages/organizer/CommunityMembersPage";
import CreateCommunityPage from "@pages/organizer/CreateCommunityPage";
import SettingsPage from "@pages/SettingsPage";
import MyRegistrationsPage from "@pages/MyRegistrationsPage";
import ProjectsPage from "@pages/projects/ProjectsPage";
import ProfileBuilderPage from "@pages/setup/ProfileBuilderPage";
import TeamJoinPage from "@pages/teams/TeamJoinPage";
import CommunityToDosPage from "@pages/organizer/CommunityToDosPage";

import "@styles/ambient.css";

export function AppRouter() {
  return (
    <>
      <ScrollToTop />

      <Routes>
        {/* ================= AUTH ROUTES (No Navbar) ================= */}
        <Route path="/login" element={<AuthPage />} />
        <Route path="/signup" element={<AuthPage />} />

        {/* ================= PUBLIC SITE ================= */}
        {/* Uses PublicLayout (Home Navbar) */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />

          {/* PUBLIC APP ROUTES */}
          <Route path="/cos" element={<CommunitiesPage />} />
          <Route path="/cos/:slug" element={<CommunityPublicPage />} />
          <Route
            path="/communities/join/:token"
            element={<JoinCommunityByInvitePage />}
          />

          <Route path="/events/:id" element={<EventPublicPage />} />
          <Route path="/verify" element={<VerifyCertificatePage />} />
          <Route
            path="/verify/:eventId/:token"
            element={<VerifyCertificatePage />}
          />
        </Route>

        {/* ================= PUBLIC APP (LOGGED IN ONLY) ================= */}
        {/* Uses UserLayout (User Navbar) - For routes that MUST have UserNavbar but are not Dashboard */}
        <Route element={<UserLayout />}>
          {/* Team Formation */}
          <Route path="/teams/join/:token" element={<TeamJoinPage />} />

          {/* Profile Setup */}
          <Route path="/setup/profile" element={<ProfileBuilderPage />} />
        </Route>

        {/* ================= MEMBER APP ================= */}
        {/* Uses AppShell (User Navbar + Logic) */}
        <Route
          path="/app"
          element={
            <RequireAuth>
              <AppShell />
            </RequireAuth>
          }
        >
          {/* 🔹 USER PAGES -> USES DASHBOARD LAYOUT (User Navbar) */}
          <Route element={<DashboardLayout />}>
            <Route index element={<Navigate to="/app/dashboard" replace />} />

            {/* -------- MEMBER ROUTES -------- */}
            <Route
              path="dashboard"
              element={
                <RequireCommunity>
                  <DashboardPage />
                </RequireCommunity>
              }
            />

            <Route
              path="certificates"
              element={
                <RequireCommunity>
                  <CertificatesPage />
                </RequireCommunity>
              }
            />

            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="registrations" element={<MyRegistrationsPage />} />
            <Route path="projects" element={<ProjectsPage />} />

            {/* GOVERNANCE */}
            <Route
              path="governance"
              element={
                <RequireCommunity>
                  <CommunityToDosPage />
                </RequireCommunity>
              }
            />
          </Route>

          {/* 🔹 ORGANIZER APP -> USES ORGANIZER LAYOUT (Organizer Navbar) */}
          {/* Sibling to DashboardLayout, so NO UserNavbar is rendered here */}
          <Route
            path="organizer"
            element={
              <RequireAuth>
                <OrganizerLayout />
              </RequireAuth>
            }
          >
            <Route index element={<OrganizerDashboard />} />
            <Route path="create-community" element={<CreateCommunityPage />} />

            <Route path="community" element={<CommunitySettingsPage />} />
            <Route
              path="community/members"
              element={<CommunityMembersPage />}
            />

            <Route path="events" element={<OrganizerEventsPage />} />

            {/* CREATE EVENT */}
            <Route path="analytics" element={<OrganizerAnalyticsPage />} />
            <Route path="events/create" element={<CreateEventPage />} />

            {/* EVENT DETAIL + TABS */}
            <Route path="events/:id" element={<OrganizerEventDetailPage />}>
              <Route index element={<Navigate to="overview" replace />} />
              <Route path="overview" element={<EventOverviewTab />} />
              <Route path="registrations" element={<EventRegistrationsTab />} />
              <Route path="scan" element={<EventScanTab />} />
              <Route path="announcements" element={<EventAnnouncementsTab />} />
              <Route path="analytics" element={<EventAnalyticsTab />} />
              <Route path="certificates" element={<EventCertificatesTab />} />
              <Route path="team" element={<EventTeamTab />} />
              <Route path="feedback" element={<EventFeedbackTab />} />
            </Route>
          </Route>
        </Route>

        {/* ================= FALLBACK ================= */}
        <Route path="*" element={<Navigate to="/cos" replace />} />
      </Routes>
    </>
  );
}
