import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import { logout } from '@/redux/auth/authSlice';
import { apiFetch, isLiveToken } from '@/config/api';
import type { RootState } from '@/redux/store';
import { useSelector } from 'react-redux';

/**
 * One logout path for the whole app. The navbar menu used to call the logout
 * endpoint while the sidebar button only cleared local state, so the same
 * action left the server in two different places depending on which button
 * you happened to click.
 */
export const useLogout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const token = useSelector((state: RootState) => state.auth.token);

  return useCallback(async () => {
    if (isLiveToken(token)) {
      try {
        await apiFetch('/api/me/logout', { method: 'POST', token });
      } catch (error) {
        // The session is being dropped locally regardless — log and move on.
        console.error('Logout API error:', error);
      }
    }

    dispatch(logout());
    toast.success('Logged out successfully');
    navigate('/login', { replace: true });
  }, [dispatch, navigate, token]);
};

export default useLogout;
