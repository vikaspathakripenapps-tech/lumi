import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import {
  Sparkles,
  LayoutDashboard,
  Users,
  Inbox,
  CreditCard,
  CalendarDays,
  FileText,
  Bell,
  LogOut,
  X,
} from 'lucide-react';
import { logout } from '@/redux/auth/authSlice';
import './Sidebar.scss';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/users', label: 'User Management', icon: Users },
  { to: '/requests', label: 'Request Management', icon: Inbox },
  { to: '/transactions', label: 'Transaction Management', icon: CreditCard },
  { to: '/bookings', label: 'Booking Management', icon: CalendarDays },
  { to: '/cms', label: 'CMS Management', icon: FileText },
  { to: '/notifications', label: 'Notification Management', icon: Bell },
];

const Sidebar: React.FC<SidebarProps> = ({ open, onClose }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Escape closes the mobile drawer, and the page behind it must not scroll
  // while it is open.
  React.useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', onKey);
    document.body.classList.add('no-scroll');

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('no-scroll');
    };
  }, [open, onClose]);

  const handleLogout = () => {
    dispatch(logout());
    toast.success('Logged out successfully');
    navigate('/login', { replace: true });
  };

  return (
    <>
      {open && <div className="sidebar-overlay" onClick={onClose} aria-hidden="true" />}

      <aside className={`sidebar ${open ? 'sidebar--open' : ''}`}>
        <div className="sidebar__header">
          <div className="sidebar__logo">
            <Sparkles className="sidebar__logo-icon" aria-hidden="true" />
            <div>
              <span className="sidebar__logo-title">Lumanerix</span>
              <span className="sidebar__logo-subtitle">Admin Panel</span>
            </div>
          </div>
          <button type="button" className="sidebar__close" onClick={onClose} aria-label="Close menu">
            <X />
          </button>
        </div>

        <nav className="sidebar__nav">
          <span className="sidebar__section-label">Main Menu</span>
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}
            >
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__footer">
          <button type="button" className="sidebar__logout" onClick={handleLogout}>
            <LogOut aria-hidden="true" />
            <span>Logout</span>
          </button>
          <p className="sidebar__copyright">&copy; 2025 Lumanerix</p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
