import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "@/components/ProtectedRoute";
import AppLayout from "@/layouts/AppLayout";

const AuthPage = lazy(() => import("@/pages/Auth"));
const DashboardPage = lazy(() => import("@/pages/Dashboard"));
const FindRidesPage = lazy(() => import("@/pages/passenger/FindRides"));
const RideDetailPage = lazy(() => import("@/pages/passenger/RideDetail"));
const MyBookingsPage = lazy(() => import("@/pages/passenger/MyBookings"));
const OfferRidePage = lazy(() => import("@/pages/OfferRide"));
const WalletPage = lazy(() => import("@/pages/Wallet"));
const MessagesPage = lazy(() => import("@/pages/Messages"));
const ChatPage = lazy(() => import("@/pages/Chat"));
const NotificationsPage = lazy(() => import("@/pages/Notifications"));
const ProfilePage = lazy(() => import("@/pages/Profile"));
const DriverDashboard = lazy(() => import("@/pages/driver/Dashboard"));
const RequestsPage = lazy(() => import("@/pages/driver/Requests"));
const CinematicLandingPage = lazy(() => import("@/pages/CinematicLanding"));
const OtherApps = lazy(() => import("@/pages/OtherApps"));

function PageSpinner() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-orange-500 border-t-transparent" />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageSpinner />}>
        <Routes>
          <Route path="/" element={<CinematicLandingPage />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/register" element={<Navigate to="/login?mode=register" replace />} />
          <Route path="/sign-in" element={<Navigate to="/login" replace />} />
          <Route path="/sign-in/*" element={<Navigate to="/login" replace />} />
          <Route path="/sign-up" element={<Navigate to="/register" replace />} />
          <Route path="/sign-up/*" element={<Navigate to="/register" replace />} />

          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/find" element={<FindRidesPage />} />
            <Route path="/ride/:rideId" element={<RideDetailPage />} />
            <Route path="/bookings" element={<MyBookingsPage />} />
            <Route path="/offer" element={<OfferRidePage />} />
            <Route path="/wallet" element={<WalletPage />} />
            <Route path="/other-apps" element={<OtherApps />} />
            <Route path="/messages" element={<MessagesPage />} />
            <Route path="/messages/:conversationId" element={<ChatPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/driver" element={<DriverDashboard />} />
            <Route path="/driver/requests" element={<RequestsPage />} />
            <Route path="/driver/create" element={<Navigate to="/offer" replace />} />
            <Route path="*" element={<Navigate to="/find" replace />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
