import React, { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { useSelector } from 'react-redux';
import type { RootState } from '@/redux/store';
import {
  Search,
  Eye,
  X,
  CalendarDays,
  CalendarClock,
  CalendarCheck,
  CalendarX,
  Clock,
  Video,
  Copy,
  Check,
  Send,
  CheckCircle2,
  XCircle,
  Mail,
  Phone,
  Package as PackageIcon,
  Wallet,
  Receipt,
  MessageSquare,
  ExternalLink,
  Inbox,
  Plus,
} from 'lucide-react';
import Loader from '@/components/Loader/Loader';
import Pagination from '@/components/Pagination/Pagination';
import { apiFetch, errorMessage, isLiveToken } from '@/config/api';
import { useModal } from '@/hooks/useModal';
import { formatINR, getInitials } from '@/utils/helpers';
import './Requests.scss';

/* ==========================================================================
   TYPES
   ========================================================================== */

type RequestStatus = 'Pending' | 'Accepted' | 'Rejected';

interface PackageRequest {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  avatarUrl?: string | null;
  packageName: string;
  packageType: string;
  sessions: string;
  duration: string;
  amount: number;
  purchasedAt: string; // ISO string
  paymentMethod: string;
  transactionId: string;
  preferredSlot: string;
  note: string;
  status: RequestStatus;
  /* filled in by the admin when the request is answered */
  meetingDate?: string; // YYYY-MM-DD
  meetingTime?: string; // HH:mm
  meetLink?: string;
  adminNote?: string;
  rejectionReason?: string;
  respondedAt?: string;
}

/* ==========================================================================
   MOCK DATA — replace with the real "get package requests" API call
   ========================================================================== */

const shiftDays = (days: number, hour = 10, minute = 0): Date => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, minute, 0, 0);
  return date;
};

const toDateInput = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const isoAt = (days: number, hour: number, minute = 0): string => shiftDays(days, hour, minute).toISOString();

const REQUEST_DATA: PackageRequest[] = [
  {
    id: 'REQ-4021', userId: 'USR-1013', userName: 'Rahul Khanna', userEmail: 'rahul.khanna@gmail.com', userPhone: '+91 66554 43322',
    packageName: 'Kundali Deep Dive', packageType: 'Kundali Reading', sessions: '1 Session', duration: '60 min',
    amount: 2999, purchasedAt: isoAt(0, 9, 15), paymentMethod: 'UPI', transactionId: 'pay_O8xKtL92mQzR4c',
    preferredSlot: 'Weekday evenings after 6 PM',
    note: 'I want a detailed reading on my career path and the right time to switch jobs.',
    status: 'Pending',
  },
  {
    id: 'REQ-4020', userId: 'USR-1010', userName: 'Meera Joshi', userEmail: 'meera.joshi@gmail.com', userPhone: '+91 99887 76655',
    packageName: 'Marriage Compatibility Pack', packageType: 'Horoscope Matching', sessions: '2 Sessions', duration: '45 min',
    amount: 4499, purchasedAt: isoAt(0, 8, 40), paymentMethod: 'Credit Card', transactionId: 'pay_N7wJsK81lPyQ3b',
    preferredSlot: 'Saturday morning',
    note: 'Need horoscope matching for a proposal my family received last week.',
    status: 'Pending',
  },
  {
    id: 'REQ-4019', userId: 'USR-1001', userName: 'Aarav Sharma', userEmail: 'aarav.sharma@gmail.com', userPhone: '+91 98765 43210',
    packageName: 'Tarot Guidance Trio', packageType: 'Tarot Session', sessions: '3 Sessions', duration: '30 min',
    amount: 2499, purchasedAt: isoAt(-1, 19, 5), paymentMethod: 'Wallet', transactionId: 'wal_M6vHrJ70kOxP2a',
    preferredSlot: 'Any day after 8 PM',
    note: 'Looking for clarity on a relationship decision.',
    status: 'Pending',
  },
  {
    id: 'REQ-4018', userId: 'USR-1005', userName: 'Karan Mehta', userEmail: 'karan.mehta@gmail.com', userPhone: '+91 54321 09876',
    packageName: 'Vastu Home Audit', packageType: 'Vastu Consultation', sessions: '1 Session', duration: '90 min',
    amount: 5999, purchasedAt: isoAt(-2, 15, 30), paymentMethod: 'Net Banking', transactionId: 'pay_K4tFpH58iMvN0y',
    preferredSlot: 'Sunday afternoon',
    note: 'We are shifting to a new flat next month and want a full Vastu check.',
    status: 'Accepted',
    meetingDate: toDateInput(shiftDays(2)), meetingTime: '16:30',
    meetLink: 'https://meet.google.com/xkq-dnvp-tya',
    adminNote: 'Please keep the floor plan of the flat handy before we start.',
    respondedAt: isoAt(-1, 11, 0),
  },
  {
    id: 'REQ-4017', userId: 'USR-1003', userName: 'Rohan Gupta', userEmail: 'rohan.gupta@gmail.com', userPhone: '+91 76543 21098',
    packageName: 'Numerology Starter', packageType: 'Numerology Session', sessions: '1 Session', duration: '30 min',
    amount: 1199, purchasedAt: isoAt(-3, 12, 10), paymentMethod: 'Debit Card', transactionId: 'pay_H1qCmE25fJsK7v',
    preferredSlot: 'Weekday lunch hours',
    note: 'Want to know the best name spelling for my new business.',
    status: 'Accepted',
    meetingDate: toDateInput(shiftDays(5)), meetingTime: '13:00',
    meetLink: 'https://meet.google.com/pra-zshm-qob',
    adminNote: '',
    respondedAt: isoAt(-2, 10, 20),
  },
  {
    id: 'REQ-4016', userId: 'USR-1008', userName: 'Ananya Iyer', userEmail: 'ananya.iyer@gmail.com', userPhone: '+91 21098 76543',
    packageName: 'Palm Reading Session', packageType: 'Palm Reading', sessions: '1 Session', duration: '45 min',
    amount: 1799, purchasedAt: isoAt(-4, 17, 45), paymentMethod: 'UPI', transactionId: 'pay_I2rDnF36gKtL8w',
    preferredSlot: 'Friday evening',
    note: 'Curious about health and longevity lines in my palm.',
    status: 'Accepted',
    meetingDate: toDateInput(shiftDays(-1)), meetingTime: '18:30',
    meetLink: 'https://meet.google.com/dwm-hkbc-yqf',
    adminNote: 'Session completed, follow-up notes shared over email.',
    respondedAt: isoAt(-3, 9, 30),
  },
  {
    id: 'REQ-4015', userId: 'USR-1006', userName: 'Ishita Rao', userEmail: 'ishita.rao@gmail.com', userPhone: '+91 43210 98765',
    packageName: 'Gemstone Recommendation', packageType: 'Gemstone Consultation', sessions: '1 Session', duration: '30 min',
    amount: 1499, purchasedAt: isoAt(-5, 20, 25), paymentMethod: 'UPI', transactionId: 'pay_F9oAkC03dHqI5t',
    preferredSlot: 'Weekend mornings',
    note: 'Please suggest a gemstone that suits my birth chart.',
    status: 'Accepted',
    meetingDate: toDateInput(shiftDays(1)), meetingTime: '11:00',
    meetLink: 'https://meet.google.com/uop-vzld-mrk',
    adminNote: 'Carry your birth certificate for exact birth-time confirmation.',
    respondedAt: isoAt(-4, 14, 15),
  },
  {
    id: 'REQ-4014', userId: 'USR-1007', userName: 'Vikram Singh', userEmail: 'vikram.singh@gmail.com', userPhone: '+91 32109 87654',
    packageName: 'Kundali Deep Dive', packageType: 'Kundali Reading', sessions: '1 Session', duration: '60 min',
    amount: 2999, purchasedAt: isoAt(-6, 10, 5), paymentMethod: 'UPI', transactionId: 'pay_G0pBlD14eIrJ6u',
    preferredSlot: 'Immediately, any time',
    note: 'Birth time is not known exactly, I only remember the date.',
    status: 'Rejected',
    rejectionReason: 'Exact birth time is required for a Kundali Deep Dive. Amount has been refunded to the original payment method.',
    respondedAt: isoAt(-5, 16, 40),
  },
  {
    id: 'REQ-4013', userId: 'USR-1012', userName: 'Kavya Desai', userEmail: 'kavya.desai@gmail.com', userPhone: '+91 77665 54433',
    packageName: 'Career Guidance Pack', packageType: 'Career Astrology', sessions: '2 Sessions', duration: '45 min',
    amount: 3499, purchasedAt: isoAt(-7, 13, 55), paymentMethod: 'Wallet', transactionId: 'wal_D7mYiA81bFoG3r',
    preferredSlot: 'Weekday mornings',
    note: 'Confused between two job offers, need help deciding.',
    status: 'Pending',
  },
  {
    id: 'REQ-4012', userId: 'USR-1009', userName: 'Aditya Nair', userEmail: 'aditya.nair@gmail.com', userPhone: '+91 10987 65432',
    packageName: 'Monthly Horoscope Plan', packageType: 'Horoscope Reading', sessions: '4 Sessions', duration: '30 min',
    amount: 4999, purchasedAt: isoAt(-8, 18, 20), paymentMethod: 'Credit Card', transactionId: 'pay_E8nZjB92cGpH4s',
    preferredSlot: 'First week of every month',
    note: 'Would like a monthly check-in call for the next four months.',
    status: 'Accepted',
    meetingDate: toDateInput(shiftDays(9)), meetingTime: '10:30',
    meetLink: 'https://meet.google.com/nbv-rtye-wsx',
    adminNote: 'This is the first of four sessions. Remaining dates will be shared after this call.',
    respondedAt: isoAt(-7, 9, 10),
  },
];

const PAGE_SIZE = 6;

type RequestFilter = 'All' | 'New Requests' | 'Upcoming' | 'Accepted' | 'Rejected';

const REQUEST_FILTERS: RequestFilter[] = ['All', 'New Requests', 'Upcoming', 'Accepted', 'Rejected'];

/* Accepts "meet.google.com/abc-defg-hij" with or without the https:// prefix */
const MEET_LINK_RE = /^(https:\/\/)?meet\.google\.com\/[A-Za-z0-9\-_/?=&.]+$/;

// Stable avatar colour per user (doesn't shift when the list is filtered)
const toneOf = (request: PackageRequest) => (request.userName || 'U').charCodeAt(0) % 5;

const scheduledAt = (request: PackageRequest): Date | null => {
  if (!request.meetingDate || !request.meetingTime) return null;
  const parsed = new Date(`${request.meetingDate}T${request.meetingTime}`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const isUpcoming = (request: PackageRequest): boolean => {
  const slot = scheduledAt(request);
  return request.status === 'Accepted' && slot !== null && slot.getTime() >= Date.now();
};

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

const formatDateTime = (iso: string): string =>
  new Date(iso).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true,
  });

const formatSlot = (request: PackageRequest): string => {
  const slot = scheduledAt(request);
  if (!slot) return '—';
  return slot.toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true,
  });
};

const emptyForm = { date: '', time: '', meetLink: '', message: '' };

/* ==========================================================================
   MAIN COMPONENT
   ========================================================================== */

const Requests: React.FC = () => {
  const token = useSelector((state: RootState) => state.auth.token);
  const isLiveApi = isLiveToken(token);

  const [requests, setRequests] = useState<PackageRequest[]>(REQUEST_DATA);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filter, setFilter] = useState<RequestFilter>('All');
  const [page, setPage] = useState(1);

  const [viewRequest, setViewRequest] = useState<PackageRequest | null>(null);
  const [decision, setDecision] = useState<'accept' | 'reject' | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [rejectReason, setRejectReason] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(false);

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(handler);
  }, [search]);

  /* ------------------------------ FETCH ------------------------------ */
  useEffect(() => {
    if (!isLiveApi) return;

    const controller = new AbortController();

    const fetchRequests = async () => {
      setLoading(true);
      try {
        const result = await apiFetch<any>('/api/admin/package-requests', {
          token,
          signal: controller.signal,
        });

        const items = result?.items || result?.data || result?.requests || (Array.isArray(result) ? result : []);

        const mapped: PackageRequest[] = items.map((item: any, index: number) => ({
          id: item.id || item._id || `REQ-${index}`,
          userId: item.user_id || item.userId || '—',
          userName: item.user_name || item.userName || item.user?.name || 'Unknown',
          userEmail: item.user_email || item.user?.email || 'N/A',
          userPhone: item.user_phone || item.user?.phone || 'N/A',
          avatarUrl: item.avatar_url || item.user?.avatar_url || null,
          packageName: item.package_name || item.package?.name || 'Package',
          packageType: item.package_type || item.package?.type || '—',
          sessions: item.sessions || item.package?.sessions || '1 Session',
          duration: item.duration || item.package?.duration || '—',
          amount: Number(item.amount ?? item.price ?? 0),
          purchasedAt: item.purchased_at || item.created_at || new Date().toISOString(),
          paymentMethod: item.payment_method || '—',
          transactionId: item.transaction_id || item.txn_id || '—',
          preferredSlot: item.preferred_slot || 'Not specified',
          note: item.note || item.message || '',
          status: (item.status || 'Pending') as RequestStatus,
          meetingDate: item.meeting_date || undefined,
          meetingTime: item.meeting_time || undefined,
          meetLink: item.meet_link || item.meeting_link || undefined,
          adminNote: item.admin_note || undefined,
          rejectionReason: item.rejection_reason || undefined,
          respondedAt: item.responded_at || undefined,
        }));

        setRequests(mapped);
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error('Fetch package requests error:', error);
        toast.error(errorMessage(error, 'Failed to fetch package requests'));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    fetchRequests();
    return () => controller.abort();
  }, [isLiveApi, token]);

  /* ------------------------------ DERIVED ------------------------------ */
  const counts = useMemo(
    () => ({
      pending: requests.filter((request) => request.status === 'Pending').length,
      upcoming: requests.filter(isUpcoming).length,
      accepted: requests.filter((request) => request.status === 'Accepted').length,
      rejected: requests.filter((request) => request.status === 'Rejected').length,
    }),
    [requests],
  );

  const filtered = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    return requests.filter((request) => {
      const matchesQuery =
        !query ||
        request.userName.toLowerCase().includes(query) ||
        request.packageName.toLowerCase().includes(query) ||
        request.userEmail.toLowerCase().includes(query) ||
        request.id.toLowerCase().includes(query);

      const matchesFilter =
        filter === 'All' ||
        (filter === 'New Requests' && request.status === 'Pending') ||
        (filter === 'Upcoming' && isUpcoming(request)) ||
        (filter === 'Accepted' && request.status === 'Accepted') ||
        (filter === 'Rejected' && request.status === 'Rejected');

      return matchesQuery && matchesFilter;
    });
  }, [requests, debouncedSearch, filter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const rangeStart = filtered.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(currentPage * PAGE_SIZE, filtered.length);

  // Back to page 1 whenever the search or filter changes
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, filter]);

  /* ------------------------------ MODAL PLUMBING ------------------------------ */
  const closeModal = () => {
    setViewRequest(null);
    setDecision(null);
    setForm(emptyForm);
    setRejectReason('');
    setErrors({});
    setCopied(false);
  };

  const openRequest = (request: PackageRequest, mode: 'accept' | null = null) => {
    setViewRequest(request);
    setDecision(request.status === 'Pending' ? 'accept' : mode);
    setForm({
      date: request.meetingDate ?? '',
      time: request.meetingTime ?? '',
      meetLink: request.meetLink ?? '',
      message: request.adminNote ?? '',
    });
    setRejectReason(request.rejectionReason ?? '');
    setErrors({});
    setCopied(false);
  };

  // Escape, body-scroll lock and focus trapping
  const dialogRef = useModal(Boolean(viewRequest), closeModal);

  /* ------------------------------ ACTIONS ------------------------------ */
  const setField = (key: keyof typeof emptyForm, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const createMeetLink = () => {
    // meet.new instantly creates a fresh Google Meet room in a new tab
    window.open('https://meet.new', '_blank', 'noopener,noreferrer');
    toast.info('Google Meet opened in a new tab — copy the link and paste it below.');
  };

  const copyMeetLink = async (link: string) => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy the link');
    }
  };

  const validateAccept = () => {
    const next: Record<string, string> = {};

    if (!form.date) {
      next.date = 'Please choose a meeting date';
    } else if (form.time) {
      const slot = new Date(`${form.date}T${form.time}`);
      if (Number.isNaN(slot.getTime())) next.date = 'Please enter a valid date and time';
      else if (slot.getTime() < Date.now()) next.date = 'The meeting date and time cannot be in the past';
    }

    if (!form.time) next.time = 'Please choose a meeting time';

    const link = form.meetLink.trim();
    if (!link) next.meetLink = 'Please paste the Google Meet link';
    else if (!MEET_LINK_RE.test(link)) next.meetLink = 'Enter a valid link, e.g. https://meet.google.com/abc-defg-hij';

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const validateReject = () => {
    const next: Record<string, string> = {};
    if (rejectReason.trim().length < 5) next.rejectReason = 'Please add a short reason for the user';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const postDecision = async (requestId: string, payload: Record<string, unknown>) => {
    if (!isLiveApi) return;
    await apiFetch(`/api/admin/package-requests/${requestId}/respond`, {
      method: 'POST',
      token,
      body: payload,
    });
  };

  const sendAcceptance = async () => {
    if (!viewRequest || !validateAccept()) return;

    const normalisedLink = form.meetLink.trim().startsWith('http')
      ? form.meetLink.trim()
      : `https://${form.meetLink.trim()}`;
    const wasScheduled = viewRequest.status === 'Accepted';

    setSending(true);
    try {
      await postDecision(viewRequest.id, {
        status: 'accepted',
        meeting_date: form.date,
        meeting_time: form.time,
        meet_link: normalisedLink,
        message: form.message.trim(),
      });

      const updated: PackageRequest = {
        ...viewRequest,
        status: 'Accepted',
        meetingDate: form.date,
        meetingTime: form.time,
        meetLink: normalisedLink,
        adminNote: form.message.trim(),
        rejectionReason: undefined,
        respondedAt: new Date().toISOString(),
      };

      setRequests((prev) => prev.map((request) => (request.id === updated.id ? updated : request)));
      toast.success(
        wasScheduled
          ? `Updated meeting details sent to ${updated.userName}`
          : `Meeting details sent to ${updated.userName}`,
      );
      closeModal();
    } catch (error) {
      console.error('Send acceptance error:', error);
      toast.error(errorMessage(error, 'Failed to send the meeting details'));
    } finally {
      setSending(false);
    }
  };

  const sendRejection = async () => {
    if (!viewRequest || !validateReject()) return;

    setSending(true);
    try {
      await postDecision(viewRequest.id, {
        status: 'rejected',
        reason: rejectReason.trim(),
      });

      const updated: PackageRequest = {
        ...viewRequest,
        status: 'Rejected',
        rejectionReason: rejectReason.trim(),
        meetingDate: undefined,
        meetingTime: undefined,
        meetLink: undefined,
        respondedAt: new Date().toISOString(),
      };

      setRequests((prev) => prev.map((request) => (request.id === updated.id ? updated : request)));
      toast.success(`${updated.userName} has been notified about the rejection`);
      closeModal();
    } catch (error) {
      console.error('Send rejection error:', error);
      toast.error(errorMessage(error, 'Failed to send the rejection'));
    } finally {
      setSending(false);
    }
  };

  /* ------------------------------ RENDER ------------------------------ */
  const modalSlot = viewRequest ? scheduledAt(viewRequest) : null;
  const showDecisionPanel = Boolean(viewRequest && (viewRequest.status === 'Pending' || decision));

  return (
    <div className="requests-page">
      {/* STAT STRIP */}
      <div className="req-stats">
        {[
          { key: 'New Requests' as RequestFilter, label: 'New Requests', value: counts.pending, icon: Inbox, tone: 'amber' },
          { key: 'Upcoming' as RequestFilter, label: 'Upcoming Sessions', value: counts.upcoming, icon: CalendarClock, tone: 'purple' },
          { key: 'Accepted' as RequestFilter, label: 'Accepted Bookings', value: counts.accepted, icon: CalendarCheck, tone: 'green' },
          { key: 'Rejected' as RequestFilter, label: 'Rejected Requests', value: counts.rejected, icon: CalendarX, tone: 'red' },
        ].map(({ key, label, value, icon: Icon, tone }) => (
          <button
            key={label}
            type="button"
            className={`req-stat req-stat--${tone} ${filter === key ? 'req-stat--active' : ''}`}
            onClick={() => setFilter(filter === key ? 'All' : key)}
            aria-pressed={filter === key}
          >
            <span className="req-stat__icon">
              <Icon aria-hidden="true" />
            </span>
            <span className="req-stat__meta">
              <span className="req-stat__value">{value}</span>
              <span className="req-stat__label">{label}</span>
            </span>
          </button>
        ))}
      </div>

      {/* TOOLBAR + TABLE */}
      <div className="panel requests-panel">
        <div className="users-toolbar">
          <div className="users-toolbar__left">
            <h2 className="panel__title">Package Requests</h2>
            <span className="count-chip">
              <Inbox size={13} aria-hidden="true" /> {filtered.length} requests
            </span>
          </div>

          <div className="users-toolbar__right">
            <div className="search-box">
              <Search aria-hidden="true" />
              <input
                type="text"
                placeholder="Search by user, package or request ID…"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search requests"
              />
            </div>

            <div className="filter-pills" role="tablist" aria-label="Filter requests">
              {REQUEST_FILTERS.map((item) => (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={filter === item}
                  className={`filter-pill ${filter === item ? 'filter-pill--active' : ''}`}
                  onClick={() => setFilter(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <Loader fullscreen={false} label="Loading requests…" />
        ) : pageRows.length > 0 ? (
          <div className="table-wrap">
            <table className="users-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Package</th>
                  <th>Purchased On</th>
                  <th>Scheduled Slot</th>
                  <th>Status</th>
                  <th className="th-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((request) => (
                  <tr key={request.id} onClick={() => openRequest(request)}>
                    <td className="cell-primary" data-label="User">
                      <div className="user-cell">
                        <span className={`user-avatar user-avatar--${toneOf(request)}`}>
                          {request.avatarUrl ? (
                            <img src={request.avatarUrl} alt="" />
                          ) : (
                            getInitials(request.userName)
                          )}
                        </span>
                        <div>
                          <strong>{request.userName}</strong>
                          <span className="user-cell__id">#{request.id}</span>
                        </div>
                      </div>
                    </td>
                    <td data-label="Package">
                      <div className="package-cell">
                        <strong>{request.packageName}</strong>
                        <span>
                          {request.sessions} · {request.duration} · {formatINR(request.amount)}
                        </span>
                      </div>
                    </td>
                    <td className="req-date" data-label="Purchased">
                      {formatDateTime(request.purchasedAt)}
                    </td>
                    <td
                      className={`req-date ${isUpcoming(request) ? 'req-date--upcoming' : ''}`}
                      data-label="Scheduled"
                    >
                      {formatSlot(request)}
                    </td>
                    <td data-label="Status">
                      <span className={`status-pill status-pill--${request.status.toLowerCase()}`}>
                        {request.status === 'Pending' ? 'New Request' : request.status}
                      </span>
                    </td>
                    <td data-label="Actions">
                      <div className="row-actions">
                        {request.status === 'Pending' && (
                          <button
                            type="button"
                            className="action-btn action-btn--accept"
                            title="Schedule meeting"
                            aria-label={`Schedule meeting for ${request.userName}`}
                            onClick={(event) => {
                              event.stopPropagation();
                              openRequest(request, 'accept');
                            }}
                          >
                            <CalendarDays />
                          </button>
                        )}
                        <button
                          type="button"
                          className="action-btn action-btn--view"
                          title="View request"
                          aria-label={`View ${request.userName}'s request`}
                          onClick={(event) => {
                            event.stopPropagation();
                            openRequest(request);
                          }}
                        >
                          <Eye />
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
              <Inbox aria-hidden="true" />
            </div>
            <h3>No requests found</h3>
            <p>Try a different filter or search term — new package bookings will appear here automatically.</p>
          </div>
        )}

        {/* PAGINATION */}
        {!loading && filtered.length > 0 && (
          <div className="table-footer">
            <span className="table-footer__info">
              Showing {rangeStart}–{rangeEnd} of {filtered.length}
            </span>
            <Pagination page={currentPage} totalPages={totalPages} onChange={setPage} />
          </div>
        )}
      </div>

      {/* ---------------- REQUEST PREVIEW + DECISION MODAL ---------------- */}
      {viewRequest && (
        <div className="modal-overlay" onClick={closeModal}>
          <div
            className="request-modal"
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={`Request ${viewRequest.id}`}
            onClick={(event) => event.stopPropagation()}
          >
            <button type="button" className="modal-close" onClick={closeModal} aria-label="Close">
              <X />
            </button>

            {/* HERO */}
            <div className="request-modal__hero">
              <span className={`request-modal__avatar user-avatar--${toneOf(viewRequest)}`}>
                {viewRequest.avatarUrl ? (
                  <img src={viewRequest.avatarUrl} alt="" />
                ) : (
                  getInitials(viewRequest.userName)
                )}
              </span>
              <div className="request-modal__hero-meta">
                <h3>{viewRequest.userName}</h3>
                <span className="request-modal__id">
                  #{viewRequest.id} · User {viewRequest.userId}
                </span>
                <div className="request-modal__badges">
                  <span className={`status-pill status-pill--${viewRequest.status.toLowerCase()}`}>
                    {viewRequest.status === 'Pending' ? 'New Request' : viewRequest.status}
                  </span>
                  <span className="package-badge">
                    <PackageIcon size={12} aria-hidden="true" /> {viewRequest.packageName}
                  </span>
                  {isUpcoming(viewRequest) && (
                    <span className="upcoming-badge">
                      <CalendarClock size={12} aria-hidden="true" /> Upcoming
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* FULL DETAIL GRID */}
            <div className="request-modal__section">
              <h4 className="request-modal__section-title">Booking Details</h4>
              <div className="request-modal__grid">
                {[
                  { icon: Mail, label: 'Email Address', value: viewRequest.userEmail },
                  { icon: Phone, label: 'Phone Number', value: viewRequest.userPhone },
                  { icon: PackageIcon, label: 'Package Name', value: viewRequest.packageName },
                  { icon: Video, label: 'Session Type', value: `${viewRequest.packageType} · ${viewRequest.sessions}` },
                  { icon: Clock, label: 'Duration', value: viewRequest.duration },
                  { icon: Wallet, label: 'Amount Paid', value: formatINR(viewRequest.amount) },
                  { icon: Receipt, label: 'Payment', value: `${viewRequest.paymentMethod} · ${viewRequest.transactionId}` },
                  { icon: CalendarDays, label: 'Purchased On', value: formatDateTime(viewRequest.purchasedAt) },
                  { icon: CalendarClock, label: 'Preferred Slot', value: viewRequest.preferredSlot },
                  ...(viewRequest.respondedAt
                    ? [{ icon: Check, label: 'Responded On', value: formatDate(viewRequest.respondedAt) }]
                    : []),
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

              {viewRequest.note && (
                <div className="note-block">
                  <span className="note-block__label">
                    <MessageSquare size={13} aria-hidden="true" /> Note from the user
                  </span>
                  <p>{viewRequest.note}</p>
                </div>
              )}
            </div>

            {/* DECISION */}
            <div className="request-modal__section">
              <h4 className="request-modal__section-title">Decision</h4>

              {/* Already scheduled — summary card */}
              {viewRequest.status === 'Accepted' && !decision && (
                <div className="schedule-card">
                  <div className="schedule-card__row">
                    <span className="schedule-card__item">
                      <CalendarDays size={15} aria-hidden="true" />
                      {modalSlot
                        ? modalSlot.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })
                        : '—'}
                    </span>
                    <span className="schedule-card__item">
                      <Clock size={15} aria-hidden="true" />
                      {modalSlot
                        ? modalSlot.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
                        : '—'}
                    </span>
                  </div>

                  {viewRequest.meetLink && (
                    <div className="meet-link">
                      <Video size={15} aria-hidden="true" />
                      <a href={viewRequest.meetLink} target="_blank" rel="noopener noreferrer">
                        {viewRequest.meetLink}
                      </a>
                      <button
                        type="button"
                        className="icon-btn"
                        title="Copy link"
                        aria-label="Copy meeting link"
                        onClick={() => copyMeetLink(viewRequest.meetLink as string)}
                      >
                        {copied ? <Check /> : <Copy />}
                      </button>
                      <a
                        className="icon-btn"
                        href={viewRequest.meetLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Open meeting"
                        aria-label="Open meeting link"
                      >
                        <ExternalLink />
                      </a>
                    </div>
                  )}

                  {viewRequest.adminNote && <p className="schedule-card__note">{viewRequest.adminNote}</p>}

                  <div className="schedule-card__actions">
                    <button type="button" className="btn-soft" onClick={() => setDecision('accept')}>
                      <CalendarClock size={16} aria-hidden="true" /> Reschedule / Update
                    </button>
                    <button type="button" className="btn-soft btn-soft--danger" onClick={() => setDecision('reject')}>
                      <XCircle size={16} aria-hidden="true" /> Cancel &amp; Reject
                    </button>
                  </div>
                </div>
              )}

              {/* Rejected — summary card */}
              {viewRequest.status === 'Rejected' && !decision && (
                <div className="reject-card">
                  <span className="reject-card__label">
                    <XCircle size={13} aria-hidden="true" /> Reason sent to the user
                  </span>
                  <p>{viewRequest.rejectionReason}</p>
                  <button type="button" className="btn-soft" onClick={() => setDecision('accept')}>
                    <CalendarClock size={16} aria-hidden="true" /> Reconsider &amp; Schedule
                  </button>
                </div>
              )}

              {showDecisionPanel && (
                <>
                  <div className="decision-toggle" role="radiogroup" aria-label="Decision">
                    <button
                      type="button"
                      role="radio"
                      aria-checked={decision === 'accept'}
                      className={`decision-toggle__btn decision-toggle__btn--accept ${decision === 'accept' ? 'decision-toggle__btn--active' : ''}`}
                      onClick={() => {
                        setDecision('accept');
                        setErrors({});
                      }}
                    >
                      <CheckCircle2 size={16} aria-hidden="true" /> Accept &amp; Schedule
                    </button>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={decision === 'reject'}
                      className={`decision-toggle__btn decision-toggle__btn--reject ${decision === 'reject' ? 'decision-toggle__btn--active' : ''}`}
                      onClick={() => {
                        setDecision('reject');
                        setErrors({});
                      }}
                    >
                      <XCircle size={16} aria-hidden="true" /> Reject Request
                    </button>
                  </div>

                  {/* ACCEPT FORM */}
                  {decision === 'accept' && (
                    <div className="req-form">
                      <div className="req-form__row">
                        <div className="field">
                          <label htmlFor="meeting-date">
                            Meeting Date <span aria-hidden="true">*</span>
                          </label>
                          <input
                            id="meeting-date"
                            type="date"
                            value={form.date}
                            min={toDateInput(new Date())}
                            onChange={(event) => setField('date', event.target.value)}
                            aria-invalid={Boolean(errors.date)}
                          />
                          {errors.date && <span className="field__error">{errors.date}</span>}
                        </div>

                        <div className="field">
                          <label htmlFor="meeting-time">
                            Meeting Time <span aria-hidden="true">*</span>
                          </label>
                          <input
                            id="meeting-time"
                            type="time"
                            value={form.time}
                            onChange={(event) => setField('time', event.target.value)}
                            aria-invalid={Boolean(errors.time)}
                          />
                          {errors.time && <span className="field__error">{errors.time}</span>}
                        </div>
                      </div>

                      <div className="field">
                        <label htmlFor="meet-link">
                          Google Meet Link <span aria-hidden="true">*</span>
                        </label>
                        <div className="field__with-action">
                          <input
                            id="meet-link"
                            type="url"
                            placeholder="https://meet.google.com/abc-defg-hij"
                            value={form.meetLink}
                            onChange={(event) => setField('meetLink', event.target.value)}
                            aria-invalid={Boolean(errors.meetLink)}
                          />
                          <button type="button" className="btn-soft" onClick={createMeetLink}>
                            <Plus size={15} aria-hidden="true" /> Create Meet
                          </button>
                        </div>
                        {errors.meetLink ? (
                          <span className="field__error">{errors.meetLink}</span>
                        ) : (
                          <span className="field__hint">
                            Click <strong>Create Meet</strong> to open a new Google Meet, then paste the link here.
                          </span>
                        )}
                      </div>

                      <div className="field">
                        <label htmlFor="admin-message">Message to User (optional)</label>
                        <textarea
                          id="admin-message"
                          rows={3}
                          placeholder="Anything the user should keep ready before the session…"
                          value={form.message}
                          onChange={(event) => setField('message', event.target.value)}
                        />
                      </div>

                      <div className="preview-strip">
                        <span className="preview-strip__label">User will see</span>
                        <p>
                          Your <strong>{viewRequest.packageName}</strong> session is confirmed for{' '}
                          <strong>
                            {form.date && form.time
                              ? new Date(`${form.date}T${form.time}`).toLocaleString('en-IN', {
                                  weekday: 'short', day: '2-digit', month: 'short', year: 'numeric',
                                  hour: '2-digit', minute: '2-digit', hour12: true,
                                })
                              : '— select a date and time —'}
                          </strong>
                          . Join here: <strong>{form.meetLink.trim() || '— paste the Meet link —'}</strong>
                        </p>
                      </div>
                    </div>
                  )}

                  {/* REJECT FORM */}
                  {decision === 'reject' && (
                    <div className="req-form">
                      <div className="field">
                        <label htmlFor="reject-reason">
                          Reason for Rejection <span aria-hidden="true">*</span>
                        </label>
                        <textarea
                          id="reject-reason"
                          rows={4}
                          placeholder="Let the user know why this request could not be scheduled…"
                          value={rejectReason}
                          onChange={(event) => {
                            setRejectReason(event.target.value);
                            setErrors((prev) => {
                              if (!prev.rejectReason) return prev;
                              const next = { ...prev };
                              delete next.rejectReason;
                              return next;
                            });
                          }}
                          aria-invalid={Boolean(errors.rejectReason)}
                        />
                        {errors.rejectReason ? (
                          <span className="field__error">{errors.rejectReason}</span>
                        ) : (
                          <span className="field__hint">This message is sent to the user along with the rejection.</span>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* FOOTER */}
            <div className="request-modal__footer">
              <button type="button" className="btn-ghost" onClick={closeModal}>
                Close
              </button>

              {viewRequest.status !== 'Pending' && decision && (
                <button type="button" className="btn-ghost" onClick={() => setDecision(null)}>
                  Cancel
                </button>
              )}

              {decision === 'accept' && (
                <button type="button" className="btn-primary" disabled={sending} onClick={sendAcceptance}>
                  <Send size={16} aria-hidden="true" />
                  {sending ? 'Sending…' : viewRequest.status === 'Accepted' ? 'Update & Resend' : 'Send to User'}
                </button>
              )}

              {decision === 'reject' && (
                <button type="button" className="btn-danger" disabled={sending} onClick={sendRejection}>
                  <XCircle size={16} aria-hidden="true" />
                  {sending ? 'Sending…' : 'Send Rejection'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Requests;
