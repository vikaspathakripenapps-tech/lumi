import React, { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import {
  Search,
  Eye,
  Trash2,
  X,
  Mail,
  Phone,
  Calendar,
  Clock,
  MapPin,
  User as UserIcon,
  Users as UsersIcon,
  CalendarCheck,
  Star,
  Sparkles,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { getInitials } from '@/utils/helpers';
import './Users.scss';

/* ==========================================================================
   MOCK DATA — replace with the real "get users" API call
   ========================================================================== */

interface AppUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  gender: 'Male' | 'Female';
  dob: string;
  birthTime: string;
  birthPlace: string;
  zodiac: string;
  status: 'Active' | 'Inactive';
  joined: string;
  bookings: number;
}

const USERS_DATA: AppUser[] = [
  { id: 'USR-1001', name: 'Aarav Sharma', email: 'aarav.sharma@gmail.com', phone: '+91 98765 43210', gender: 'Male', dob: '14 Aug 1995', birthTime: '04:35 AM', birthPlace: 'Jaipur, Rajasthan', zodiac: '♌ Leo', status: 'Active', joined: '12 Jan 2025', bookings: 14 },
  { id: 'USR-1002', name: 'Priya Patel', email: 'priya.patel@gmail.com', phone: '+91 87654 32109', gender: 'Female', dob: '02 Mar 1998', birthTime: '11:20 PM', birthPlace: 'Ahmedabad, Gujarat', zodiac: '♓ Pisces', status: 'Active', joined: '03 Feb 2025', bookings: 9 },
  { id: 'USR-1003', name: 'Rohan Gupta', email: 'rohan.gupta@gmail.com', phone: '+91 76543 21098', gender: 'Male', dob: '21 Nov 1992', birthTime: '06:50 AM', birthPlace: 'Lucknow, Uttar Pradesh', zodiac: '♏ Scorpio', status: 'Active', joined: '18 Feb 2025', bookings: 22 },
  { id: 'USR-1004', name: 'Sneha Verma', email: 'sneha.verma@gmail.com', phone: '+91 65432 10987', gender: 'Female', dob: '09 Jun 1996', birthTime: '02:15 PM', birthPlace: 'Bhopal, Madhya Pradesh', zodiac: '♊ Gemini', status: 'Inactive', joined: '25 Feb 2025', bookings: 3 },
  { id: 'USR-1005', name: 'Karan Mehta', email: 'karan.mehta@gmail.com', phone: '+91 54321 09876', gender: 'Male', dob: '30 Apr 1990', birthTime: '08:05 AM', birthPlace: 'Mumbai, Maharashtra', zodiac: '♉ Taurus', status: 'Active', joined: '04 Mar 2025', bookings: 17 },
  { id: 'USR-1006', name: 'Ishita Rao', email: 'ishita.rao@gmail.com', phone: '+91 43210 98765', gender: 'Female', dob: '17 Sep 1999', birthTime: '09:40 PM', birthPlace: 'Hyderabad, Telangana', zodiac: '♍ Virgo', status: 'Active', joined: '12 Mar 2025', bookings: 6 },
  { id: 'USR-1007', name: 'Vikram Singh', email: 'vikram.singh@gmail.com', phone: '+91 32109 87654', gender: 'Male', dob: '25 Dec 1988', birthTime: '12:10 AM', birthPlace: 'Chandigarh', zodiac: '♑ Capricorn', status: 'Inactive', joined: '20 Mar 2025', bookings: 1 },
  { id: 'USR-1008', name: 'Ananya Iyer', email: 'ananya.iyer@gmail.com', phone: '+91 21098 76543', gender: 'Female', dob: '08 Jul 1997', birthTime: '05:25 PM', birthPlace: 'Chennai, Tamil Nadu', zodiac: '♋ Cancer', status: 'Active', joined: '02 Apr 2025', bookings: 11 },
  { id: 'USR-1009', name: 'Aditya Nair', email: 'aditya.nair@gmail.com', phone: '+91 10987 65432', gender: 'Male', dob: '19 Feb 1994', birthTime: '07:55 AM', birthPlace: 'Kochi, Kerala', zodiac: '♒ Aquarius', status: 'Active', joined: '15 Apr 2025', bookings: 8 },
  { id: 'USR-1010', name: 'Meera Joshi', email: 'meera.joshi@gmail.com', phone: '+91 99887 76655', gender: 'Female', dob: '03 Oct 1993', birthTime: '10:30 AM', birthPlace: 'Pune, Maharashtra', zodiac: '♎ Libra', status: 'Active', joined: '28 Apr 2025', bookings: 19 },
  { id: 'USR-1011', name: 'Arjun Reddy', email: 'arjun.reddy@gmail.com', phone: '+91 88776 65544', gender: 'Male', dob: '27 May 1991', birthTime: '03:45 PM', birthPlace: 'Bengaluru, Karnataka', zodiac: '♊ Gemini', status: 'Inactive', joined: '10 May 2025', bookings: 2 },
  { id: 'USR-1012', name: 'Kavya Desai', email: 'kavya.desai@gmail.com', phone: '+91 77665 54433', gender: 'Female', dob: '12 Jan 2000', birthTime: '06:20 AM', birthPlace: 'Surat, Gujarat', zodiac: '♑ Capricorn', status: 'Active', joined: '22 May 2025', bookings: 5 },
  { id: 'USR-1013', name: 'Rahul Khanna', email: 'rahul.khanna@gmail.com', phone: '+91 66554 43322', gender: 'Male', dob: '05 Apr 1989', birthTime: '01:35 PM', birthPlace: 'New Delhi', zodiac: '♈ Aries', status: 'Active', joined: '30 May 2025', bookings: 27 },
];

const PAGE_SIZE = 6;

type StatusFilter = 'All' | 'Active' | 'Inactive';

const STATUS_FILTERS: StatusFilter[] = ['All', 'Active', 'Inactive'];

// Stable avatar colour per user (doesn't shift when the list is filtered)
const toneOf = (user: AppUser) => user.name.charCodeAt(0) % 5;

/* ==========================================================================
   MAIN COMPONENT
   ========================================================================== */

const Users: React.FC = () => {
  const [users, setUsers] = useState<AppUser[]>(USERS_DATA);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [page, setPage] = useState(1);
  const [viewUser, setViewUser] = useState<AppUser | null>(null);
  const [userToDelete, setUserToDelete] = useState<AppUser | null>(null);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const phoneQuery = query.replace(/\s/g, '');
    return users.filter((user) => {
      const matchesQuery =
        !query ||
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        user.phone.replace(/\s/g, '').includes(phoneQuery);
      const matchesStatus = statusFilter === 'All' || user.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [users, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const rangeStart = filtered.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(currentPage * PAGE_SIZE, filtered.length);

  // Back to page 1 whenever the search or filter changes
  useEffect(() => {
    setPage(1);
  }, [search, statusFilter]);

  // Escape closes modals; lock body scroll while a modal is open
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setUserToDelete(null);
        setViewUser(null);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = viewUser || userToDelete ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [viewUser, userToDelete]);

  const confirmDelete = () => {
    if (!userToDelete) return;
    // TODO: replace with the real "delete user" API call
    setUsers((prev) => prev.filter((user) => user.id !== userToDelete.id));
    toast.success(`${userToDelete.name} has been deleted`);
    setUserToDelete(null);
    setViewUser(null);
  };

  return (
    <div className="users-page">
      {/* TOOLBAR */}
      <div className="panel users-panel">
        <div className="users-toolbar">
          <div className="users-toolbar__left">
            <h2 className="panel__title">All Users</h2>
            <span className="count-chip">
              <UsersIcon size={13} aria-hidden="true" /> {filtered.length} users
            </span>
          </div>

          <div className="users-toolbar__right">
            <div className="search-box">
              <Search aria-hidden="true" />
              <input
                type="text"
                placeholder="Search by name, email or phone…"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search users"
              />
            </div>

            <div className="filter-pills" role="tablist" aria-label="Filter by status">
              {STATUS_FILTERS.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={statusFilter === filter}
                  className={`filter-pill ${statusFilter === filter ? 'filter-pill--active' : ''}`}
                  onClick={() => setStatusFilter(filter)}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* TABLE */}
        {pageRows.length > 0 ? (
          <div className="table-wrap">
            <table className="users-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Phone No.</th>
                  <th>Status</th>
                  <th className="th-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((user) => (
                  <tr key={user.id} onClick={() => setViewUser(user)}>
                    <td>
                      <div className="user-cell">
                        <span className={`user-avatar user-avatar--${toneOf(user)}`}>
                          {getInitials(user.name)}
                        </span>
                        <div>
                          <strong>{user.name}</strong>
                          <span className="user-cell__id">#{user.id}</span>
                        </div>
                      </div>
                    </td>
                    <td>{user.email}</td>
                    <td>{user.phone}</td>
                    <td>
                      <span className={`status-pill status-pill--${user.status.toLowerCase()}`}>
                        {user.status}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="action-btn action-btn--view"
                          title="View Profile"
                          aria-label={`View ${user.name}'s profile`}
                          onClick={(event) => {
                            event.stopPropagation();
                            setViewUser(user);
                          }}
                        >
                          <Eye />
                        </button>
                        <button
                          type="button"
                          className="action-btn action-btn--delete"
                          title="Delete User"
                          aria-label={`Delete ${user.name}`}
                          onClick={(event) => {
                            event.stopPropagation();
                            setUserToDelete(user);
                          }}
                        >
                          <Trash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state__icon">
              <UsersIcon aria-hidden="true" />
            </div>
            <h3>No users found</h3>
            <p>Try adjusting your search or filter to find what you&apos;re looking for.</p>
          </div>
        )}

        {/* PAGINATION */}
        {filtered.length > 0 && (
          <div className="table-footer">
            <span className="table-footer__info">
              Showing {rangeStart}–{rangeEnd} of {filtered.length}
            </span>
            <div className="pagination">
              <button
                type="button"
                className="page-btn"
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
                aria-label="Previous page"
              >
                <ChevronLeft />
              </button>
              {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
                <button
                  key={pageNumber}
                  type="button"
                  className={`page-btn ${currentPage === pageNumber ? 'page-btn--active' : ''}`}
                  onClick={() => setPage(pageNumber)}
                  aria-label={`Page ${pageNumber}`}
                  aria-current={currentPage === pageNumber ? 'page' : undefined}
                >
                  {pageNumber}
                </button>
              ))}
              <button
                type="button"
                className="page-btn"
                disabled={currentPage === totalPages}
                onClick={() => setPage(currentPage + 1)}
                aria-label="Next page"
              >
                <ChevronRight />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ---------------- VIEW PROFILE MODAL ---------------- */}
      {viewUser && (
        <div className="modal-overlay" onClick={() => setViewUser(null)}>
          <div
            className="user-modal"
            role="dialog"
            aria-modal="true"
            aria-label={`${viewUser.name}'s profile`}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close"
              onClick={() => setViewUser(null)}
              aria-label="Close"
            >
              <X />
            </button>

            <div className="user-modal__hero">
              <span className={`user-modal__avatar user-avatar--${toneOf(viewUser)}`}>
                {getInitials(viewUser.name)}
              </span>
              <h3>{viewUser.name}</h3>
              <span className="user-modal__id">#{viewUser.id}</span>
              <div className="user-modal__badges">
                <span className={`status-pill status-pill--${viewUser.status.toLowerCase()}`}>
                  {viewUser.status}
                </span>
                <span className="zodiac-badge">
                  <Sparkles size={12} aria-hidden="true" /> {viewUser.zodiac}
                </span>
              </div>
            </div>

            <div className="user-modal__grid">
              {[
                { icon: Mail, label: 'Email Address', value: viewUser.email },
                { icon: Phone, label: 'Phone Number', value: viewUser.phone },
                { icon: UserIcon, label: 'Gender', value: viewUser.gender },
                { icon: Calendar, label: 'Date of Birth', value: viewUser.dob },
                { icon: Clock, label: 'Time of Birth', value: viewUser.birthTime },
                { icon: MapPin, label: 'Place of Birth', value: viewUser.birthPlace },
                { icon: CalendarCheck, label: 'Joined On', value: viewUser.joined },
                { icon: Star, label: 'Total Bookings', value: String(viewUser.bookings) },
              ].map(({ icon: Icon, label, value }) => (
                <div className="detail-item" key={label}>
                  <div className="detail-item__icon">
                    <Icon aria-hidden="true" />
                  </div>
                  <div>
                    <span className="detail-item__label">{label}</span>
                    <span className="detail-item__value">{value}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="user-modal__footer">
              <button
                type="button"
                className="btn-danger"
                onClick={() => setUserToDelete(viewUser)}
              >
                <Trash2 size={16} aria-hidden="true" /> Delete User
              </button>
              <button type="button" className="btn-ghost" onClick={() => setViewUser(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- DELETE CONFIRMATION MODAL ---------------- */}
      {userToDelete && (
        <div className="modal-overlay" onClick={() => setUserToDelete(null)}>
          <div
            className="confirm-modal"
            role="alertdialog"
            aria-modal="true"
            aria-label="Confirm delete"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="confirm-modal__icon">
              <AlertTriangle aria-hidden="true" />
            </div>
            <h3>Delete User?</h3>
            <p>
              Are you sure you want to delete <strong>{userToDelete.name}</strong>? This action
              cannot be undone.
            </p>
            <div className="confirm-modal__actions">
              <button type="button" className="btn-ghost" onClick={() => setUserToDelete(null)}>
                Cancel
              </button>
              <button type="button" className="btn-danger" onClick={confirmDelete}>
                <Trash2 size={16} aria-hidden="true" /> Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
