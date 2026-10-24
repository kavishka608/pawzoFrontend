import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { ProtectedRoute, AdminRoute, GuestRoute } from '@/components/layout/RouteGuards';
import { PageLoader } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';

// Auth
import LoginPage from '@/pages/auth/LoginPage';
import RegisterPage from '@/pages/auth/RegisterPage';
import VerifyEmailPage from '@/pages/auth/VerifyEmailPage';
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage';
import ResetPasswordPage from '@/pages/auth/ResetPasswordPage';
import SocialCallbackPage from '@/pages/auth/SocialCallbackPage';

// Public
import LandingPage from '@/pages/public/LandingPage';
import PublicHealthPage from '@/pages/public/PublicHealthPage';
import NotFoundPage from '@/pages/public/NotFoundPage';

// Lazily loaded feature areas keep the first bundle small.
const DashboardPage = lazy(() => import('@/pages/account/DashboardPage'));
const PetsPage = lazy(() => import('@/pages/pets/PetsPage'));
const PetDetailPage = lazy(() => import('@/pages/pets/PetDetailPage'));
const RemindersPage = lazy(() => import('@/pages/pets/RemindersPage'));
const PetNamesPage = lazy(() => import('@/pages/pets/PetNamesPage'));
const ReportListPage = lazy(() => import('@/pages/reports/ReportListPage'));
const ReportDetailPage = lazy(() => import('@/pages/reports/ReportDetailPage'));
const MapPage = lazy(() => import('@/pages/reports/MapPage'));
const ServicesPage = lazy(() => import('@/pages/services/ServicesPage'));
const ServiceDetailPage = lazy(() => import('@/pages/services/ServiceDetailPage'));
const BookingsPage = lazy(() => import('@/pages/services/BookingsPage'));
const RentalsPage = lazy(() => import('@/pages/rentals/RentalsPage'));
const RentalDetailPage = lazy(() => import('@/pages/rentals/RentalDetailPage'));
const RentalRequestsPage = lazy(() => import('@/pages/rentals/RentalRequestsPage'));
const ProductsPage = lazy(() => import('@/pages/marketplace/ProductsPage'));
const ProductDetailPage = lazy(() => import('@/pages/marketplace/ProductDetailPage'));
const PetSalesPage = lazy(() => import('@/pages/marketplace/PetSalesPage'));
const PetSaleDetailPage = lazy(() => import('@/pages/marketplace/PetSaleDetailPage'));
const BusinessesPage = lazy(() => import('@/pages/marketplace/BusinessesPage'));
const MyListingsPage = lazy(() => import('@/pages/marketplace/MyListingsPage'));
const OrdersPage = lazy(() => import('@/pages/marketplace/OrdersPage'));
const NotificationsPage = lazy(() => import('@/pages/account/NotificationsPage'));
const MyReviewsPage = lazy(() => import('@/pages/account/MyReviewsPage'));
const ComplaintsPage = lazy(() => import('@/pages/account/ComplaintsPage'));
const ProfilePage = lazy(() => import('@/pages/account/ProfilePage'));

// Admin
const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage'));
const AdminUsersPage = lazy(() => import('@/pages/admin/AdminUsersPage'));
const AdminPetsPage = lazy(() => import('@/pages/admin/AdminPetsPage'));
const AdminPetReportsPage = lazy(() => import('@/pages/admin/AdminPetReportsPage'));
const AdminBusinessesPage = lazy(() => import('@/pages/admin/AdminBusinessesPage'));
const AdminProductsPage = lazy(() => import('@/pages/admin/AdminProductsPage'));
const AdminPetSalesPage = lazy(() => import('@/pages/admin/AdminPetSalesPage'));
const AdminServicesPage = lazy(() => import('@/pages/admin/AdminServicesPage'));
const AdminTransactionsPage = lazy(() => import('@/pages/admin/AdminTransactionsPage'));
const AdminLostFoundPage = lazy(() => import('@/pages/admin/AdminLostFoundPage'));
const AdminMatchesPage = lazy(() => import('@/pages/admin/AdminMatchesPage'));
const AdminReviewsPage = lazy(() => import('@/pages/admin/AdminReviewsPage'));
const AdminComplaintsPage = lazy(() => import('@/pages/admin/AdminComplaintsPage'));
const AdminChatbotPage = lazy(() => import('@/pages/admin/AdminChatbotPage'));
const AdminCategoriesPage = lazy(() => import('@/pages/admin/AdminCategoriesPage'));
const AdminAnnouncementsPage = lazy(() => import('@/pages/admin/AdminAnnouncementsPage'));
const AdminAuditLogsPage = lazy(() => import('@/pages/admin/AdminAuditLogsPage'));
const AdminProfilePage = lazy(() => import('@/pages/admin/AdminProfilePage'));

/**
 * Pages that are public for guests but should render inside the app shell
 * for signed-in users (marketplace browsing).
 */
function AdaptiveShell() {
  const { isAuthenticated, booting } = useAuth();
  if (booting) return <PageLoader />;
  return isAuthenticated ? <AppLayout /> : <PublicLayout />;
}

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Guest-only auth screens */}
        <Route element={<GuestRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
          </Route>
        </Route>
        <Route element={<AuthLayout />}>
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/auth/:provider/callback" element={<SocialCallbackPage />} />
        </Route>

        {/* Public */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/share/:token" element={<PublicHealthPage />} />
        </Route>

        {/* Public browsing — shell adapts to auth state */}
        <Route element={<AdaptiveShell />}>
          <Route path="/marketplace/products" element={<ProductsPage />} />
          <Route path="/marketplace/products/:id" element={<ProductDetailPage />} />
          <Route path="/marketplace/pet-sales" element={<PetSalesPage />} />
          <Route path="/marketplace/pet-sales/:id" element={<PetSaleDetailPage />} />
        </Route>

        {/* Signed-in app */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/pets" element={<PetsPage />} />
            <Route path="/pets/:id" element={<PetDetailPage />} />
            <Route path="/reminders" element={<RemindersPage />} />
            <Route path="/pet-names" element={<PetNamesPage />} />

            <Route path="/lost-pets" element={<ReportListPage kind="lost" />} />
            <Route path="/lost-pets/:id" element={<ReportDetailPage kind="lost" />} />
            <Route path="/found-pets" element={<ReportListPage kind="found" />} />
            <Route path="/found-pets/:id" element={<ReportDetailPage kind="found" />} />
            <Route path="/stray-reports" element={<ReportListPage kind="stray" />} />
            <Route path="/stray-reports/:id" element={<ReportDetailPage kind="stray" />} />
            <Route path="/map" element={<MapPage />} />

            <Route path="/services" element={<ServicesPage />} />
            <Route path="/services/:id" element={<ServiceDetailPage />} />
            <Route path="/bookings" element={<BookingsPage />} />
            <Route path="/rentals" element={<RentalsPage />} />
            <Route path="/rentals/:id" element={<RentalDetailPage />} />
            <Route path="/rental-requests" element={<RentalRequestsPage />} />

            <Route path="/businesses" element={<BusinessesPage />} />
            <Route path="/my-listings" element={<MyListingsPage />} />
            <Route path="/orders" element={<OrdersPage />} />

            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/my-reviews" element={<MyReviewsPage />} />
            <Route path="/complaints" element={<ComplaintsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
        </Route>

        {/* Admin console */}
        <Route element={<AdminRoute />}>
          <Route element={<AppLayout mode="admin" />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/pets" element={<AdminPetsPage />} />
            <Route path="/admin/pet-reports" element={<AdminPetReportsPage />} />
            <Route path="/admin/businesses" element={<AdminBusinessesPage />} />
            <Route path="/admin/products" element={<AdminProductsPage />} />
            <Route path="/admin/pet-sales" element={<AdminPetSalesPage />} />
            <Route path="/admin/services" element={<AdminServicesPage />} />
            <Route path="/admin/transactions" element={<AdminTransactionsPage />} />
            <Route path="/admin/lost-found" element={<AdminLostFoundPage />} />
            <Route path="/admin/matches" element={<AdminMatchesPage />} />
            <Route path="/admin/reviews" element={<AdminReviewsPage />} />
            <Route path="/admin/complaints" element={<AdminComplaintsPage />} />
            <Route path="/admin/chatbot" element={<AdminChatbotPage />} />
            <Route path="/admin/categories" element={<AdminCategoriesPage />} />
            <Route path="/admin/announcements" element={<AdminAnnouncementsPage />} />
            <Route path="/admin/audit-logs" element={<AdminAuditLogsPage />} />
            <Route path="/admin/profile" element={<AdminProfilePage />} />
          </Route>
        </Route>

        <Route path="/home" element={<Navigate to="/" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
