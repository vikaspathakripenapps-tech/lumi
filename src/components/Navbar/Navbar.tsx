import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { Menu, Bell, ChevronDown, UserCircle, LogOut } from 'lucide-react';
import { logout } from '@/redux/auth/authSlice';
import type { RootState } from '@/redux/store';
import { apiFetch, isLiveToken } from '@/config/api';
import { getInitials } from '@/utils/helpers';
import './Navbar.scss';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/users': 'User Management',
  '/requests': 'Request Management',
  '/transactions': 'Transaction Management',
  '/bookings': 'Booking Management',
  '/cms': 'CMS Management',
  '/notifications': 'Notification Management',
  '/profile': 'Profile Settings',
};

interface NavbarProps {
  onMenuClick: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onMenuClick }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const chipRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.user);
  const token = useSelector((state: RootState) => state.auth.token);

  const title = PAGE_TITLES[location.pathname] ?? 'Dashboard';

  // Close the dropdown when clicking anywhere outside of it
  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (chipRef.current && !chipRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleLogout = async () => {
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
  };

  return (
    <nav className="navbar">
      <button type="button" className="navbar__burger" onClick={onMenuClick} aria-label="Open menu">
        <Menu />
      </button>

      <h1 className="navbar__title">{title}</h1>

      <button
        type="button"
        className="navbar__bell"
        onClick={() => navigate('/notifications')}
        aria-label="Notifications"
      >
        <Bell />
        <span className="navbar__bell-dot" />
      </button>

      <div className="profile-chip" ref={chipRef}>
        <button
          type="button"
          className="profile-chip__button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
        >
          <span className="profile-chip__avatar">
            {user?.avatar ? <img src={user.avatar} alt="Admin avatar" /> : getInitials(user?.name)}
          </span>
          <span className="profile-chip__meta">
            <span className="profile-chip__name">{user?.name ?? 'Admin'}</span>
            <span className="profile-chip__role">{user?.role ?? 'Super Admin'}</span>
          </span>
          <ChevronDown className={`profile-chip__chevron ${menuOpen ? 'profile-chip__chevron--open' : ''}`} />
        </button>

        {menuOpen && (
          <div className="profile-chip__dropdown" role="menu">
            <div className="profile-chip__dropdown-header">
              <strong>{user?.name ?? 'Admin'}</strong>
              <span>{user?.email ?? 'admin@astroadmin.com'}</span>
            </div>
            <button
              type="button"
              className="profile-chip__item"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                navigate('/profile');
              }}
            >
              <UserCircle aria-hidden="true" /> Profile Settings
            </button>
            <button
              type="button"
              className="profile-chip__item profile-chip__item--danger"
              role="menuitem"
              onClick={handleLogout}
            >
              <LogOut aria-hidden="true" /> Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
