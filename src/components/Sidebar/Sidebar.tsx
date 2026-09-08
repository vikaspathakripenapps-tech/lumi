import React from 'react';
import { NavLink } from 'react-router-dom';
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
import { useModal } from '@/hooks/useModal';
import { useLogout } from '@/hooks/useLogout';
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
  const handleLogout = useLogout();

  // Below $bp-lg this aside is a modal drawer, so it needs what every other
  // dialog gets: Escape to close, focus moved inside and kept there, focus
  // returned on close, and the *shared* reference-counted scroll lock. It
  // previously toggled `body.no-scroll` directly, which unlocked the page
  // behind any modal that happened to be open at the same time.
  const drawerRef = useModal<HTMLElement>(open, onClose);

  return (
    <>
      {open && <div className="sidebar-overlay" onClick={onClose} aria-hidden="true" />}

      <aside
        ref={drawerRef}
        className={`sidebar ${open ? 'sidebar--open' : ''}`}
        {...(open ? { role: 'dialog', 'aria-modal': true, 'aria-label': 'Main menu' } : {})}
      >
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
