import {useEffect} from 'react';
import {MotionConfig} from 'motion/react';
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import {
  RedirectIfAuthenticated,
  RequireAdmin,
  RequireAuth,
  RequireVerifiedStudent,
} from '@/src/components/auth/RouteGuards';
import {AppLayout} from '@/src/components/layout/AppLayout';
import {Toast} from '@/src/components/ui/Toast';
import {AuthProvider, useAuth} from '@/src/context/AuthContext';
import {MarketplaceProvider} from '@/src/context/MarketplaceContext';
import {AdminLayout} from '@/src/layouts/AdminLayout';
import {DashboardLayout} from '@/src/layouts/DashboardLayout';
import {ExplorePage} from '@/src/pages/ExplorePage';
import {HomePage} from '@/src/pages/HomePage';
import {NotFoundPage} from '@/src/pages/NotFoundPage';
import {ProductDetailPage} from '@/src/pages/ProductDetailPage';
import {RequestsPage} from '@/src/pages/RequestsPage';
import {WishlistPage} from '@/src/pages/WishlistPage';
import {LoginPage} from '@/src/pages/auth/LoginPage';
import {RegisterPage} from '@/src/pages/auth/RegisterPage';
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

/**
 * Unified marketplace shell:
 * - Authenticated students get the single standard DashboardLayout sidebar.
 * - Unauthenticated visitors (or admins browsing) get the public AppLayout.
 * - Waits for session verification so page refreshes never flicker.
 */
function AdaptiveMarketplaceShell() {
  const {isAuthenticated, isAdmin, isSuspended, loading} = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f6f8f4]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#0b1812] border-t-transparent" />
      </div>
    );
  }

  if (isAuthenticated && !isAdmin && !isSuspended) {
    return <DashboardLayout />;
  }

  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  );
}

function HomeRoute() {
  const {isAuthenticated, isAdmin, loading} = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#07110d]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#a3e635] border-t-transparent" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin' : '/explore'} replace />;
  }

  return (
    <AppLayout>
      <HomePage />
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
              {/* Landing & Auth Routes */}
              <Route path="/" element={<HomeRoute />} />
              <Route element={<PublicShell />}>
                <Route
                  path="/login"
                  element={
                    <RedirectIfAuthenticated>
                      <LoginPage />
                    </RedirectIfAuthenticated>
                  }
                />
                <Route
                  path="/register"
                  element={
                    <RedirectIfAuthenticated>
                      <RegisterPage />
                    </RedirectIfAuthenticated>
                  }
                />
                <Route
                  path="/verify-email"
                  element={<Navigate to="/explore" replace />}
                />
              </Route>

              {/* Unified Marketplace Routes (Adaptive Layout: Standard Authenticated Sidebar when signed in) */}
              <Route element={<AdaptiveMarketplaceShell />}>
                <Route path="/explore" element={<ExplorePage />} />
                <Route path="/category/:slug" element={<ExplorePage />} />
                <Route path="/requests" element={<RequestsPage />} />
                <Route path="/product/:id" element={<ProductDetailPage />} />
                <Route path="/seller/:id" element={<SellerPublicProfilePage />} />
                <Route path="/wishlist" element={<WishlistPage />} />
              </Route>

              {/* Authenticated Student Workspace Routes */}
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

              {/* Independent Super-Admin Moderation Console */}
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

              <Route element={<PublicShell />}>
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
            <Toast />
          </MarketplaceProvider>
        </AuthProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
