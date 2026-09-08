import React, { Suspense, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Sidebar from '@/components/Sidebar/Sidebar';
import Navbar from '@/components/Navbar/Navbar';
import Loader from '@/components/Loader/Loader';
import { updateProfile } from '@/redux/auth/authSlice';
import type { RootState } from '@/redux/store';
import { apiFetch, isLiveToken } from '@/config/api';
import './DashboardLayout.scss';

const DashboardLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const dispatch = useDispatch();
  const token = useSelector((state: RootState) => state.auth.token);

  // Close the mobile drawer whenever the route changes
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  // Fetch admin profile
  useEffect(() => {
    if (!isLiveToken(token)) return;

    const controller = new AbortController();

    const fetchProfile = async () => {
      try {
        const result = await apiFetch<any>('/api/admin/auth/me', { token, signal: controller.signal });
        dispatch(updateProfile(result?.user ?? result));
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error('Failed to fetch admin profile:', error);
      }
    };

    fetchProfile();
    return () => controller.abort();
  }, [token, dispatch]);

  return (
    <div className="dashboard-layout">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="dashboard-main">
        <Navbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="dashboard-content">
          {/* Scoped to the content area so the sidebar and navbar stay put
              while a lazy route chunk loads, instead of the whole shell being
              replaced by a full-screen spinner on every first navigation. */}
          <Suspense fallback={<Loader fullscreen={false} />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
