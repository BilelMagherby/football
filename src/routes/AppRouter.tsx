import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { PublicLayout } from '@/layouts/PublicLayout';
import { ProtectedRoute } from './ProtectedRoute';

import { HomePage } from '@/pages/public/HomePage';
import { MatchesPage } from '@/pages/public/MatchesPage';
import { MatchDetailPage } from '@/pages/public/MatchDetailPage';
import { PlayersPage } from '@/pages/public/PlayersPage';
import { PlayerDetailPage } from '@/pages/public/PlayerDetailPage';
import { TeamsPage } from '@/pages/public/TeamsPage';
import { TeamDetailPage } from '@/pages/public/TeamDetailPage';
import { StadiumsPage } from '@/pages/public/StadiumsPage';
import { StadiumDetailPage } from '@/pages/public/StadiumDetailPage';
import { PricingPage } from '@/pages/public/PricingPage';
import { AboutPage } from '@/pages/public/AboutPage';
import { ContactPage } from '@/pages/public/ContactPage';
import { NotFoundPage } from '@/pages/public/NotFoundPage';

import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';

import {
  PlayerBookingsPage,
  PlayerDashboardLayout,
  PlayerMatchesPage,
  PlayerOverviewPage,
  PlayerTeamsPage,
} from '@/pages/player/PlayerDashboard';
import {
  TeamDashboardLayout,
  TeamHistoryPage,
  TeamInvitationsPage,
  TeamMembersPage,
  TeamOpponentsPage,
  TeamOverviewPage,
  TeamStatsPage,
} from '@/pages/team/TeamDashboard';
import {
  OwnerCalendarPage,
  OwnerCustomersPage,
  OwnerDashboardLayout,
  OwnerOverviewPage,
  OwnerPitchesPage,
  OwnerPricingPage,
  OwnerReservationsPage,
  OwnerReviewsPage,
  OwnerStadiumsPage,
} from '@/pages/stadium/OwnerDashboard';
import {
  AdminDashboardLayout,
  AdminMatchesPage,
  AdminOverviewPage,
  AdminPaymentsPage,
  AdminReportsPage,
  AdminReservationsPage,
  AdminReviewsPage,
  AdminSettingsPage,
  AdminStadiumsPage,
  AdminSubscriptionsPage,
  AdminTeamsPage,
  AdminUsersPage,
} from '@/pages/admin/AdminDashboard';

import { MessagesView } from '@/features/notifications/MessagesView';
import { NotificationsView } from '@/features/notifications/NotificationsView';
import { SubscriptionView } from '@/features/subscriptions/SubscriptionView';
import { ProfileView } from '@/features/players/ProfileView';
import { SettingsView } from '@/features/players/SettingsView';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public site */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/matches" element={<MatchesPage />} />
          <Route path="/matches/:id" element={<MatchDetailPage />} />
          <Route path="/players" element={<PlayersPage />} />
          <Route path="/players/:id" element={<PlayerDetailPage />} />
          <Route path="/teams" element={<TeamsPage />} />
          <Route path="/teams/:id" element={<TeamDetailPage />} />
          <Route path="/stadiums" element={<StadiumsPage />} />
          <Route path="/stadiums/:id" element={<StadiumDetailPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Route>

        {/* Player dashboard (accessible to any authenticated user) */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<PlayerDashboardLayout />}>
            <Route index element={<PlayerOverviewPage />} />
            <Route path="matches" element={<PlayerMatchesPage />} />
            <Route path="teams" element={<PlayerTeamsPage />} />
            <Route path="bookings" element={<PlayerBookingsPage />} />
            <Route path="messages" element={<MessagesView />} />
            <Route path="notifications" element={<NotificationsView />} />
            <Route path="profile" element={<ProfileView />} />
            <Route path="subscription" element={<SubscriptionView />} />
            <Route path="settings" element={<SettingsView />} />
          </Route>
        </Route>

        {/* Team manager dashboard */}
        <Route element={<ProtectedRoute allowedRoles={['team_manager', 'admin']} />}>
          <Route path="/team/dashboard" element={<TeamDashboardLayout />}>
            <Route index element={<TeamOverviewPage />} />
            <Route path="members" element={<TeamMembersPage />} />
            <Route path="invitations" element={<TeamInvitationsPage />} />
            <Route path="opponents" element={<TeamOpponentsPage />} />
            <Route path="history" element={<TeamHistoryPage />} />
            <Route path="stats" element={<TeamStatsPage />} />
            <Route path="subscription" element={<SubscriptionView />} />
          </Route>
        </Route>

        {/* Stadium owner dashboard */}
        <Route element={<ProtectedRoute allowedRoles={['stadium_owner', 'admin']} />}>
          <Route path="/owner/dashboard" element={<OwnerDashboardLayout />}>
            <Route index element={<OwnerOverviewPage />} />
            <Route path="stadiums" element={<OwnerStadiumsPage />} />
            <Route path="pitches" element={<OwnerPitchesPage />} />
            <Route path="calendar" element={<OwnerCalendarPage />} />
            <Route path="reservations" element={<OwnerReservationsPage />} />
            <Route path="pricing" element={<OwnerPricingPage />} />
            <Route path="customers" element={<OwnerCustomersPage />} />
            <Route path="reviews" element={<OwnerReviewsPage />} />
            <Route path="revenue" element={<OwnerOverviewPage />} />
            <Route path="subscription" element={<SubscriptionView />} />
            <Route path="settings" element={<SettingsView />} />
          </Route>
        </Route>

        {/* Admin dashboard */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="/admin" element={<AdminDashboardLayout />}>
            <Route index element={<AdminOverviewPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="players" element={<AdminUsersPage roleFilter="player" />} />
            <Route path="teams" element={<AdminTeamsPage />} />
            <Route path="owners" element={<AdminUsersPage roleFilter="stadium_owner" />} />
            <Route path="stadiums" element={<AdminStadiumsPage />} />
            <Route path="matches" element={<AdminMatchesPage />} />
            <Route path="reservations" element={<AdminReservationsPage />} />
            <Route path="subscriptions" element={<AdminSubscriptionsPage />} />
            <Route path="payments" element={<AdminPaymentsPage />} />
            <Route path="reviews" element={<AdminReviewsPage />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="analytics" element={<AdminOverviewPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
        </Route>

        <Route element={<PublicLayout />}>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
