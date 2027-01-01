import {useEffect} from 'react';
import {MotionConfig} from 'motion/react';
import {
  BrowserRouter,
  Outlet,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import {RequireAdmin, RequireAuth, RequireVerifiedStudent} from '@/src/components/auth/RouteGuards';
import {AppLayout} from '@/src/components/layout/AppLayout';
import {Toast} from '@/src/components/ui/Toast';
import {AuthProvider} from '@/src/context/AuthContext';
import {MarketplaceProvider} from '@/src/context/MarketplaceContext';
import {AdminLayout} from '@/src/layouts/AdminLayout';
import {DashboardLayout} from '@/src/layouts/DashboardLayout';
import {ExplorePage} from '@/src/pages/ExplorePage';
import {HomePage} from '@/src/pages/HomePage';
import {NotFoundPage} from '@/src/pages/NotFoundPage';
import {ProductDetailPage} from '@/src/pages/ProductDetailPage';
import {WishlistPage} from '@/src/pages/WishlistPage';
import {ForgotPasswordPage} from '@/src/pages/auth/ForgotPasswordPage';
import {LoginPage} from '@/src/pages/auth/LoginPage';
import {RegisterPage} from '@/src/pages/auth/RegisterPage';
import {ResetPasswordPage} from '@/src/pages/auth/ResetPasswordPage';
import {VerifyEmailPage} from '@/src/pages/auth/VerifyEmailPage';
import {SellerPublicProfilePage} from '@/src/pages/public/SellerPublicProfilePage';
import {StudentDashboardPage} from '@/src/pages/student/StudentDashboardPage';
import {MessagesPage} from '@/src/pages/student/MessagesPage';
import {PaymentsPage} from '@/src/pages/student/PaymentsPage';
import {NotificationsPage} from '@/src/pages/student/NotificationsPage';
import {StudentProfilePage} from '@/src/pages/student/StudentProfilePage';
import {SellerListingsPage} from '@/src/pages/seller/SellerListingsPage';
import {ListingFormPage} from '@/src/pages/seller/ListingFormPage';
import {AdminOverviewPage} from '@/src/pages/admin/AdminOverviewPage';
import {AdminStudentsPage} from '@/src/pages/admin/AdminStudentsPage';
import {AdminProductsPage} from '@/src/pages/admin/AdminProductsPage';
import {AdminReportsPage} from '@/src/pages/admin/AdminReportsPage';
import {AdminCategoriesPage} from '@/src/pages/admin/AdminCategoriesPage';
import {AdminAnnouncementsPage} from '@/src/pages/admin/AdminAnnouncementsPage';
import {AdminActivityPage} from '@/src/pages/admin/AdminActivityPage';

function ScrollManager() {
  const {pathname, hash} = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({behavior: 'smooth'});
        return;
      }
    }
    window.scrollTo({top: 0, behavior: 'auto'});
  }, [pathname, hash]);

  return null;
}

function PublicShell() {
  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AuthProvider>
          <MarketplaceProvider>
            <ScrollManager />
            <Routes>
              {/* Public Marketplace & Auth */}
              <Route element={<PublicShell />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/explore" element={<ExplorePage />} />
                <Route path="/category/:slug" element={<ExplorePage />} />
                <Route path="/product/:id" element={<ProductDetailPage />} />
                <Route path="/seller/:id" element={<SellerPublicProfilePage />} />
                <Route path="/wishlist" element={<WishlistPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/verify-email" element={<VerifyEmailPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              {/* Student & Seller Unified Dashboard */}
              <Route
                path="/dashboard"
                element={
                  <RequireAuth>
                    <DashboardLayout />
                  </RequireAuth>
                }
              >
                <Route index element={<StudentDashboardPage />} />
                <Route path="listings" element={<SellerListingsPage />} />
                <Route
                  path="listings/new"
                  element={
                    <RequireVerifiedStudent>
                      <ListingFormPage />
                    </RequireVerifiedStudent>
                  }
                />
                <Route
                  path="listings/:id/edit"
                  element={
                    <RequireVerifiedStudent>
                      <ListingFormPage />
                    </RequireVerifiedStudent>
                  }
                />
                <Route
                  path="messages"
                  element={
                    <RequireVerifiedStudent>
                      <MessagesPage />
                    </RequireVerifiedStudent>
                  }
                />
                <Route
                  path="messages/:conversationId"
                  element={
                    <RequireVerifiedStudent>
                      <MessagesPage />
                    </RequireVerifiedStudent>
                  }
                />
                <Route
                  path="payments"
                  element={
                    <RequireVerifiedStudent>
                      <PaymentsPage />
                    </RequireVerifiedStudent>
                  }
                />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="profile" element={<StudentProfilePage />} />
              </Route>

              {/* Independent Admin Moderation Console */}
              <Route
                path="/admin"
                element={
                  <RequireAdmin>
                    <AdminLayout />
                  </RequireAdmin>
                }
              >
                <Route index element={<AdminOverviewPage />} />
                <Route path="students" element={<AdminStudentsPage />} />
                <Route path="products" element={<AdminProductsPage />} />
                <Route path="reports" element={<AdminReportsPage />} />
                <Route path="categories" element={<AdminCategoriesPage />} />
                <Route path="announcements" element={<AdminAnnouncementsPage />} />
                <Route path="activity" element={<AdminActivityPage />} />
              </Route>
            </Routes>
            <Toast />
          </MarketplaceProvider>
        </AuthProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
