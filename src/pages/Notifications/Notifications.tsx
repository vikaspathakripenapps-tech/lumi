import React, { useEffect, useMemo, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { toast } from 'react-toastify';
import {
  Send,
  Bell,
  Mail,
  MessageSquare,
  Users as UsersIcon,
  Clock,
  Calendar,
  CalendarClock,
  Zap,
  Type,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import './Notifications.scss';

/* ==========================================================================
   REUSABLE INPUTS (same look & feel as the rest of the panel)
   ========================================================================== */

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode;
  error?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ icon, error, className, ...props }, ref) => (
    <div className="custom-input-wrapper">
      {icon && <div className="input-icon-left">{icon}</div>}
      <input
        ref={ref}
        className={`custom-input ${error ? 'custom-input--error' : ''} ${className || ''}`}
        {...props}
      />
      {error && <span className="error-message">{error}</span>}
    </div>
  )
);
Input.displayName = 'Input';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ error, className, ...props }, ref) => (
    <div className="custom-input-wrapper">
      <textarea
        ref={ref}
        className={`custom-textarea ${error ? 'custom-textarea--error' : ''} ${className || ''}`}
        {...props}
      />
      {error && <span className="error-message">{error}</span>}
    </div>
  )
);
Textarea.displayName = 'Textarea';

/* ==========================================================================
   TYPES + MOCK DATA — replace with the real "notifications" API calls
   ========================================================================== */

type Audience = 'All Users' | 'Active Users' | 'Inactive Users';
type Channel = 'Push' | 'Email' | 'SMS';
type NotifStatus = 'Sent' | 'Scheduled';

interface AppNotification {
  id: string;
  title: string;
  message: string;
  audience: Audience;
  channel: Channel;
  status: NotifStatus;
  timestamp: string;
}

const AUDIENCES: Audience[] = ['All Users', 'Active Users', 'Inactive Users'];

const CHANNELS: { key: Channel; icon: React.ElementType }[] = [
  { key: 'Push', icon: Bell },
];

const CHANNEL_ICON: Record<Channel, React.ElementType> = {
  Push: Bell,
  Email: Mail,
  SMS: MessageSquare,
};

const NOTIF_DATA: AppNotification[] = [
  { id: 'NTF-3008', title: 'Raksha Bandhan Special Offer 🎉', message: 'Flat 50% off on all Kundali readings this festive week. Book your session now!', audience: 'All Users', channel: 'Push', status: 'Scheduled', timestamp: '09 Aug 2025, 10:00 AM' },
  { id: 'NTF-3007', title: 'Full Moon Meditation — Live Session', message: 'Join our astrologers for a guided full moon meditation. Limited seats available.', audience: 'Active Users', channel: 'Push', status: 'Scheduled', timestamp: '08 Aug 2025, 8:30 PM' },
  { id: 'NTF-3006', title: 'We miss you among the stars ✨', message: 'It has been a while! Complete your birth profile and get a free mini horoscope.', audience: 'Inactive Users', channel: 'Email', status: 'Scheduled', timestamp: '07 Aug 2025, 6:00 PM' },
  { id: 'NTF-3005', title: 'Weekly Horoscope is here', message: 'Your stars have aligned — check what this week holds for your sign.', audience: 'All Users', channel: 'Push', status: 'Sent', timestamp: '05 Aug 2025, 9:00 AM' },
  { id: 'NTF-3004', title: 'Wallet Cashback Weekend', message: 'Recharge your wallet this weekend and get 10% extra credits instantly.', audience: 'Active Users', channel: 'SMS', status: 'Sent', timestamp: '02 Aug 2025, 11:30 AM' },
  { id: 'NTF-3003', title: 'New astrologer joined!', message: 'Pt. Vikram Shastri, expert in Vedic astrology with 15+ years of experience, is now available.', audience: 'All Users', channel: 'Push', status: 'Sent', timestamp: '30 Jul 2025, 5:45 PM' },
  { id: 'NTF-3002', title: 'Your Kundali report is ready', message: 'Detailed Kundali analysis reports have been delivered to your registered email.', audience: 'Active Users', channel: 'Email', status: 'Sent', timestamp: '28 Jul 2025, 2:15 PM' },
  { id: 'NTF-3001', title: 'App update v2.4 is live', message: 'Smoother bookings, new tarot section and dark mode improvements. Update now!', audience: 'All Users', channel: 'Push', status: 'Sent', timestamp: '25 Jul 2025, 10:00 AM' },
];

const formatDateTime = (date: Date) => {
  const day = date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const time = date.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });
  return `${day}, ${time.toUpperCase()}`;
};

type Tab = 'All' | NotifStatus;
const TABS: Tab[] = ['All', 'Sent', 'Scheduled'];

const MESSAGE_LIMIT = 250;

/* ==========================================================================
   MAIN COMPONENT
   ========================================================================== */

const Notifications: React.FC = () => {
  const [notifications, setNotifications] = useState<AppNotification[]>(NOTIF_DATA);
  const [audience, setAudience] = useState<Audience>('All Users');
  const [channel, setChannel] = useState<Channel>('Push');
  const [mode, setMode] = useState<'now' | 'schedule'>('now');
  const [tab, setTab] = useState<Tab>('All');
  const [sending, setSending] = useState(false);
  const [notifToDelete, setNotifToDelete] = useState<AppNotification | null>(null);

  const form = useForm({
    defaultValues: { title: '', message: '', date: '', time: '' },
  });

  const messageValue = form.watch('message') ?? '';

  const filtered = useMemo(
    () => notifications.filter((notif) => tab === 'All' || notif.status === tab),
    [notifications, tab]
  );

  const counts = useMemo(
    () => ({
      All: notifications.length,
      Sent: notifications.filter((notif) => notif.status === 'Sent').length,
      Scheduled: notifications.filter((notif) => notif.status === 'Scheduled').length,
    }),
    [notifications]
  );

  // Escape closes the confirm modal; lock body scroll while it is open
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setNotifToDelete(null);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = notifToDelete ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [notifToDelete]);

  const switchMode = (next: 'now' | 'schedule') => {
    setMode(next);
    form.clearErrors(['date', 'time']);
  };

  const onSubmit = form.handleSubmit(async (data) => {
    let timestamp = '';

    if (mode === 'schedule') {
      const when = new Date(`${data.date}T${data.time}`);
      if (Number.isNaN(when.getTime()) || when.getTime() <= Date.now()) {
        form.setError('time', { message: 'Pick a future date & time' });
        return;
      }
      timestamp = formatDateTime(when);
    } else {
      timestamp = formatDateTime(new Date());
    }

    setSending(true);
    // TODO: replace with the real "send / schedule notification" API call
    await new Promise((resolve) => setTimeout(resolve, 600));
    setSending(false);

    const item: AppNotification = {
      id: `NTF-${Date.now()}`,
      title: data.title.trim(),
      message: data.message.trim(),
      audience,
      channel,
      status: mode === 'schedule' ? 'Scheduled' : 'Sent',
      timestamp,
    };

    setNotifications((prev) => [item, ...prev]);
    toast.success(
      mode === 'schedule'
        ? `Notification scheduled for ${timestamp}`
        : `Notification sent to ${audience}`
    );
    form.reset();
  });

  const sendScheduledNow = (id: string) => {
    // TODO: replace with the real "send scheduled notification now" API call
    const now = formatDateTime(new Date());
    setNotifications((prev) =>
      prev.map((notif) =>
        notif.id === id ? { ...notif, status: 'Sent' as const, timestamp: now } : notif
      )
    );
    toast.success('Notification sent');
  };

  const confirmDelete = () => {
    if (!notifToDelete) return;
    // TODO: replace with the real "delete notification" API call
    setNotifications((prev) => prev.filter((notif) => notif.id !== notifToDelete.id));
    toast.success('Notification deleted');
    setNotifToDelete(null);
  };

  return (
    <div className="notif-page">
      <div className="notif-grid">
        {/* ---------------- COMPOSE ---------------- */}
        <section className="panel notif-compose">
          <header className="notif-head">
            <div className="notif-head__icon">
              <Send aria-hidden="true" />
            </div>
            <div>
              <h2>Send Notification</h2>
              <p>Reach your users instantly or schedule it for later</p>
            </div>
          </header>

          <form onSubmit={onSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="nt-title">Notification Title</label>
              <Controller
                name="title"
                control={form.control}
                rules={{
                  required: 'Title is required',
                  maxLength: { value: 80, message: 'Keep the title under 80 characters' },
                }}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="nt-title"
                    type="text"
                    placeholder="e.g. Weekly Horoscope is here ✨"
                    icon={<Type />}
                    error={form.formState.errors.title?.message}
                  />
                )}
              />
            </div>

            <div className="form-group">
              <label htmlFor="nt-message">
                Message
                <span className={`char-count ${messageValue.length > MESSAGE_LIMIT ? 'char-count--over' : ''}`}>
                  {messageValue.length}/{MESSAGE_LIMIT}
                </span>
              </label>
              <Controller
                name="message"
                control={form.control}
                rules={{
                  required: 'Message is required',
                  maxLength: { value: MESSAGE_LIMIT, message: `Keep the message under ${MESSAGE_LIMIT} characters` },
                }}
                render={({ field }) => (
                  <Textarea
                    {...field}
                    id="nt-message"
                    placeholder="Write the notification message your users will see…"
                    maxLength={MESSAGE_LIMIT + 1}
                    error={form.formState.errors.message?.message}
                  />
                )}
              />
            </div>

            <div className="form-group">
              <label>Audience</label>
              <div className="choice-pills" role="radiogroup" aria-label="Audience">
                {AUDIENCES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    role="radio"
                    aria-checked={audience === item}
                    className={`choice-pill ${audience === item ? 'choice-pill--active' : ''}`}
                    onClick={() => setAudience(item)}
                  >
                    <UsersIcon aria-hidden="true" /> {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label>Channel</label>
              <div className="choice-pills" role="radiogroup" aria-label="Channel">
                {CHANNELS.map(({ key, icon: Icon }) => (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={channel === key}
                    className={`choice-pill ${channel === key ? 'choice-pill--active' : ''}`}
                    onClick={() => setChannel(key)}
                  >
                    <Icon aria-hidden="true" /> {key}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label>Delivery</label>
              <div className="mode-toggle" role="radiogroup" aria-label="Delivery mode">
                <button
                  type="button"
                  role="radio"
                  aria-checked={mode === 'now'}
                  className={`mode-btn ${mode === 'now' ? 'mode-btn--active' : ''}`}
                  onClick={() => switchMode('now')}
                >
                  <Zap aria-hidden="true" /> Send Now
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={mode === 'schedule'}
                  className={`mode-btn ${mode === 'schedule' ? 'mode-btn--active' : ''}`}
                  onClick={() => switchMode('schedule')}
                >
                  <CalendarClock aria-hidden="true" /> Schedule
                </button>
              </div>
            </div>

            {mode === 'schedule' && (
              <div className="schedule-row">
                <div className="form-group">
                  <label htmlFor="nt-date">Date</label>
                  <Controller
                    name="date"
                    control={form.control}
                    rules={{ required: 'Date is required' }}
                    render={({ field }) => (
                      <Input
                        {...field}
                        id="nt-date"
                        type="date"
                        min={new Date().toISOString().split('T')[0]}
                        icon={<Calendar />}
                        error={form.formState.errors.date?.message}
                      />
                    )}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="nt-time">Time</label>
                  <Controller
                    name="time"
                    control={form.control}
                    rules={{ required: 'Time is required' }}
                    render={({ field }) => (
                      <Input
                        {...field}
                        id="nt-time"
                        type="time"
                        icon={<Clock />}
                        error={form.formState.errors.time?.message}
                      />
                    )}
                  />
                </div>
              </div>
            )}

            <button type="submit" className="notif-btn" disabled={sending}>
              {mode === 'schedule' ? (
                <>
                  <CalendarClock size={18} aria-hidden="true" />
                  {sending ? 'Scheduling…' : 'Schedule Notification'}
                </>
              ) : (
                <>
                  <Send size={18} aria-hidden="true" />
                  {sending ? 'Sending…' : 'Send Notification'}
                </>
              )}
            </button>
          </form>
        </section>

        {/* ---------------- HISTORY ---------------- */}
        <section className="panel notif-history">
          <div className="users-toolbar">
            <div className="users-toolbar__left">
              <h2 className="panel__title">Notification History</h2>
              <span className="count-chip">
                <Bell size={13} aria-hidden="true" /> {counts.All} total
              </span>
            </div>

            <div className="filter-pills" role="tablist" aria-label="Filter notifications">
              {TABS.map((item) => (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={tab === item}
                  className={`filter-pill ${tab === item ? 'filter-pill--active' : ''}`}
                  onClick={() => setTab(item)}
                >
                  {item} ({counts[item]})
                </button>
              ))}
            </div>
          </div>

          {filtered.length > 0 ? (
            <div className="notif-list">
              {filtered.map((notif) => {
                const ChannelIcon = CHANNEL_ICON[notif.channel];
                return (
                  <article className="notif-item" key={notif.id}>
                    <div className={`notif-item__icon notif-item__icon--${notif.channel.toLowerCase()}`}>
                      <ChannelIcon aria-hidden="true" />
                    </div>

                    <div className="notif-item__body">
                      <div className="notif-item__top">
                        <strong>{notif.title}</strong>
                        <span className={`status-pill status-pill--${notif.status.toLowerCase()}`}>
                          {notif.status}
                        </span>
                      </div>
                      <p>{notif.message}</p>
                      <div className="notif-item__meta">
                        <span>
                          <UsersIcon size={12} aria-hidden="true" /> {notif.audience}
                        </span>
                        <span>
                          <ChannelIcon size={12} aria-hidden="true" /> {notif.channel}
                        </span>
                        <span>
                          <Clock size={12} aria-hidden="true" />
                          {notif.status === 'Sent'
                            ? `Sent ${notif.timestamp}`
                            : `Scheduled for ${notif.timestamp}`}
                        </span>
                      </div>
                    </div>

                    <div className="notif-item__actions">
                      {notif.status === 'Scheduled' && (
                        <button
                          type="button"
                          className="action-btn action-btn--view"
                          title="Send Now"
                          aria-label={`Send ${notif.title} now`}
                          onClick={() => sendScheduledNow(notif.id)}
                        >
                          <Send />
                        </button>
                      )}
                      <button
                        type="button"
                        className="action-btn action-btn--delete"
                        title="Delete Notification"
                        aria-label={`Delete ${notif.title}`}
                        onClick={() => setNotifToDelete(notif)}
                      >
                        <Trash2 />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state__icon">
                <Bell aria-hidden="true" />
              </div>
              <h3>No {tab === 'All' ? '' : tab.toLowerCase()} notifications</h3>
              <p>Compose a notification on the left to reach your users.</p>
            </div>
          )}
        </section>
      </div>

      {/* ---------------- DELETE CONFIRMATION MODAL ---------------- */}
      {notifToDelete && (
        <div className="modal-overlay" onClick={() => setNotifToDelete(null)}>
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
            <h3>Delete Notification?</h3>
            <p>
              Are you sure you want to delete <strong>{notifToDelete.title}</strong>?
              {notifToDelete.status === 'Scheduled' && ' It will no longer be sent.'}{' '}
              This action cannot be undone.
            </p>
            <div className="confirm-modal__actions">
              <button type="button" className="btn-ghost" onClick={() => setNotifToDelete(null)}>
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

export default Notifications;
