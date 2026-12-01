import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import LoadingState from '../components/common/LoadingState';
import ProtectedRoute from './ProtectedRoute';
import AdminRoute from './AdminRoute';

// Lazy-loaded public page components
const HomePage = lazy(() => import('../pages/Home/HomePage'));
const NotesPage = lazy(() => import('../pages/Notes/NotesPage'));
const ProductDetailsPage = lazy(() => import('../pages/Notes/ProductDetailsPage'));
const CoursesPage = lazy(() => import('../pages/Courses/CoursesPage'));
const CourseDetailsPage = lazy(() => import('../pages/Courses/CourseDetailsPage'));
const CartPage = lazy(() => import('../pages/Cart/CartPage'));
const LoginPage = lazy(() => import('../pages/Auth/LoginPage'));
const RegisterPage = lazy(() => import('../pages/Auth/RegisterPage'));
const NotFoundPage = lazy(() => import('../pages/NotFound/NotFoundPage'));

// Dashboard lazy-loaded pages
const DashboardLayout = lazy(() => import('../pages/Dashboard/DashboardLayout'));
const DashboardOverview = lazy(() => import('../pages/Dashboard/DashboardOverview'));
const MyNotesPage = lazy(() => import('../pages/Dashboard/MyNotesPage'));
const SecureReaderPage = lazy(() => import('../pages/Dashboard/SecureReaderPage'));
const MyCoursesPage = lazy(() => import('../pages/Dashboard/MyCoursesPage'));
const WishlistPage = lazy(() => import('../pages/Dashboard/WishlistPage'));
const OrdersPage = lazy(() => import('../pages/Dashboard/OrdersPage'));
const ProfilePage = lazy(() => import('../pages/Dashboard/ProfilePage'));

// Admin lazy-loaded pages
const AdminLayout = lazy(() => import('../pages/Admin/AdminLayout'));
const AdminDashboardOverview = lazy(() => import('../pages/Admin/AdminDashboardOverview'));
const AdminNotesListPage = lazy(() => import('../pages/Admin/AdminNotesListPage'));
const AdminNoteFormPage = lazy(() => import('../pages/Admin/AdminNoteFormPage'));
const AdminCoursesListPage = lazy(() => import('../pages/Admin/AdminCoursesListPage'));
const AdminCourseFormPage = lazy(() => import('../pages/Admin/AdminCourseFormPage'));
const AdminCategoriesPage = lazy(() => import('../pages/Admin/AdminCategoriesPage'));
const AdminUsersPage = lazy(() => import('../pages/Admin/AdminUsersPage'));
const AdminOrdersPage = lazy(() => import('../pages/Admin/AdminOrdersPage'));
const AdminSiteDesignerPage = lazy(() => import('../pages/Admin/AdminSiteDesignerPage'));

export const AppRoutes = () => {
  return (
    <Suspense fallback={<LoadingState message="Loading page..." className="min-h-[50vh]" />}>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          {/* Core Catalog & Info Pages */}
          <Route index element={<HomePage />} />
          <Route path="notes" element={<NotesPage />} />
          <Route path="notes/:id" element={<ProductDetailsPage />} />
          <Route path="courses" element={<CoursesPage />} />
          <Route path="courses/:id" element={<CourseDetailsPage />} />

          {/* Cart & Global Wishlist */}
          <Route path="cart" element={<CartPage />} />
          <Route path="wishlist" element={<WishlistPage />} />

          {/* Authentication Pages */}
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />

          {/* Nested Student Dashboard (Protected for authenticated users) */}
          <Route path="dashboard" element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route index element={<DashboardOverview />} />
              <Route path="notes" element={<MyNotesPage />} />
              <Route path="notes/:id/read" element={<SecureReaderPage itemType="note" />} />
              <Route path="courses" element={<MyCoursesPage />} />
              <Route path="courses/:id/read" element={<SecureReaderPage itemType="course" />} />
              <Route path="wishlist" element={<WishlistPage />} />
              <Route path="orders" element={<OrdersPage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="settings" element={<Navigate to="/dashboard/profile" replace />} />
            </Route>
          </Route>

          {/* Admin Portal (Strictly protected for admin role only) */}
          <Route path="admin" element={<AdminRoute />}>
            <Route element={<AdminLayout />}>
              <Route index element={<AdminDashboardOverview />} />
              <Route path="notes" element={<AdminNotesListPage />} />
              <Route path="notes/new" element={<AdminNoteFormPage />} />
              <Route path="notes/:id/edit" element={<AdminNoteFormPage />} />
              <Route path="courses" element={<AdminCoursesListPage />} />
              <Route path="courses/new" element={<AdminCourseFormPage />} />
              <Route path="courses/:id/edit" element={<AdminCourseFormPage />} />
              <Route path="orders" element={<AdminOrdersPage />} />
              <Route path="customize" element={<AdminSiteDesignerPage />} />
              <Route path="categories" element={<AdminCategoriesPage />} />
              <Route path="users" element={<AdminUsersPage />} />
            </Route>
          </Route>

          {/* 404 Fallback */}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
