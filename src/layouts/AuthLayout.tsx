import React, { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import Loader from '@/components/Loader/Loader';

const AuthLayout: React.FC = () => {
  return (
    <div className="auth-layout">
      <Suspense fallback={<Loader />}>
        <Outlet />
      </Suspense>
    </div>
  );
};

export default AuthLayout;
