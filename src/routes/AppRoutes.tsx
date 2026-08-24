import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Loader from '@/components/Loader/Loader';
import DashboardLayout from '@/layouts/DashboardLayout';
import AuthLayout from '@/layouts/AuthLayout';
import ProtectedRoute from './ProtectedRoute';
import PublicRoute from './PublicRoute';
import ComingSoon from '@/pages/ComingSoon/ComingSoon';

const Login = lazy(() => import('@/pages/Auth/Login/Login'));
const ForgotPassword = lazy(() => import('@/pages/Auth/ForgotPassword/ForgotPassword'));
const Dashboard = lazy(() => import('@/pages/Dashboard/Dashboard'));
const Profile = lazy(() => import('@/pages/Profile/Profile'));
const Users = lazy(() => import('@/pages/Users/Users'));
const Requests = lazy(() => import('@/pages/Requests/Requests'));
const Transactions = lazy(() => import('@/pages/Transactions/Transactions'));
const Notifications = lazy(() => import('@/pages/Notifications/Notifications'));
const Cms = lazy(() => import('@/pages/Cms/Cms'));

const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<Loader />}>
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
          </Route>
        </Route>

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/users" element={<Users />} />
            <Route path="/requests" element={<Requests />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/bookings" element={<ComingSoon title="Booking Management" />} />
            <Route path="/cms" element={<Cms />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Route>

        {/* Fallback */}
        <Route path="*" element={<div>404 Not Found</div>} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
