import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Users,
  UserCheck,
  UserX,
  CalendarCheck,
  CalendarClock,
  CalendarX,
  Wallet,
  TrendingUp,
  TrendingDown,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import type { ChartData, ChartOptions, ScriptableContext } from 'chart.js';
import { Line } from 'react-chartjs-2';
import type { RootState } from '@/redux/store';
import { compactINR, formatINR, getInitials } from '@/utils/helpers';
import './Dashboard.scss';
import { BRAND } from '@/constants/theme';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

/* ==========================================================================
   MOCK DATA — replace with real API calls when the backend is ready
   ========================================================================== */

interface StatConfig {
  label: string;
  value: string;
  trend: number;
  icon: React.ElementType;
  tone: 'purple' | 'green' | 'amber' | 'teal' | 'orange' | 'red';
  highlight?: boolean;
}

const STATS: StatConfig[] = [
  { label: 'Total Users', value: '12,847', trend: 12.5, icon: Users, tone: 'purple' },
  { label: 'Active Users', value: '9,432', trend: 8.2, icon: UserCheck, tone: 'green' },
  { label: 'Inactive Users', value: '3,415', trend: -2.4, icon: UserX, tone: 'amber' },
  { label: 'Completed Bookings', value: '8,265', trend: 18.2, icon: CalendarCheck, tone: 'teal' },
  { label: 'Pending Bookings', value: '342', trend: 4.6, icon: CalendarClock, tone: 'orange' },
  { label: 'Cancelled Bookings', value: '127', trend: -1.8, icon: CalendarX, tone: 'red' },
  { label: 'Total Revenue', value: '₹24,58,300', trend: 22.4, icon: Wallet, tone: 'purple', highlight: true },
];

type Period = 'day' | 'week' | 'month' | 'year';

const PERIODS: { key: Period; label: string }[] = [
  { key: 'day', label: 'Day' },
  { key: 'week', label: 'Week' },
  { key: 'month', label: 'Month' },
  { key: 'year', label: 'Year' },
];

const REVENUE: Record<Period, { labels: string[]; values: number[]; caption: string }> = {
  day: {
    labels: ['9 AM', '11 AM', '1 PM', '3 PM', '5 PM', '7 PM', '9 PM'],
    values: [2400, 5200, 8100, 6900, 9800, 12400, 15200],
    caption: "Today's earnings, hour by hour",
  },
  week: {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    values: [42000, 55500, 48800, 61200, 58400, 84600, 91300],
    caption: 'Earnings across this week',
  },
  month: {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    values: [212000, 265400, 243800, 298600],
    caption: 'Earnings across this month',
  },
  year: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    values: [128000, 145200, 162800, 151400, 178900, 196300, 188700, 214600, 232400, 258900, 271300, 304500],
    caption: 'Earnings across this year',
  },
};

interface Booking {
  id: string;
  customer: string;
  service: string;
  astrologer: string;
  datetime: string;
  amount: number;
  status: 'Confirmed' | 'Pending' | 'Rescheduled';
}

const UPCOMING_BOOKINGS: Booking[] = [
  { id: 'BK-2041', customer: 'Aarav Sharma', service: 'Kundali Reading', astrologer: 'Pt. Rajesh Joshi', datetime: 'Today, 4:30 PM', amount: 1499, status: 'Confirmed' },
  { id: 'BK-2042', customer: 'Priya Patel', service: 'Tarot Session', astrologer: 'Meera Iyer', datetime: 'Today, 6:00 PM', amount: 999, status: 'Pending' },
  { id: 'BK-2043', customer: 'Rohan Gupta', service: 'Horoscope Matching', astrologer: 'Pt. Vikram Shastri', datetime: 'Tomorrow, 11:00 AM', amount: 2199, status: 'Confirmed' },
  { id: 'BK-2044', customer: 'Sneha Verma', service: 'Palm Reading', astrologer: 'Anjali Nair', datetime: 'Tomorrow, 3:15 PM', amount: 799, status: 'Rescheduled' },
  { id: 'BK-2045', customer: 'Karan Mehta', service: 'Vastu Consultation', astrologer: 'Pt. Suresh Trivedi', datetime: '9 Aug, 10:00 AM', amount: 2999, status: 'Confirmed' },
  { id: 'BK-2046', customer: 'Ishita Rao', service: 'Numerology Session', astrologer: 'Deepak Kulkarni', datetime: '9 Aug, 5:45 PM', amount: 1199, status: 'Pending' },
];

const STATUS_CLASS: Record<Booking['status'], string> = {
  Confirmed: 'status-pill--confirmed',
  Pending: 'status-pill--pending',
  Rescheduled: 'status-pill--rescheduled',
};

/* ==========================================================================
   CHART CONFIG
   ========================================================================== */

const chartOptions: ChartOptions<'line'> = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: 'index', intersect: false },
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#2a285c',
      padding: 12,
      cornerRadius: 10,
      displayColors: false,
      titleFont: { family: "'Poppins', sans-serif", size: 12 },
      bodyFont: { family: "'Poppins', sans-serif", size: 13, weight: 'bold' },
      callbacks: {
        label: (item) => ` ${formatINR(Number(item.parsed.y))}`,
      },
    },
  },
  scales: {
    x: {
      grid: { display: false },
      border: { display: false },
      ticks: { color: '#8a8fb0', font: { family: "'Poppins', sans-serif", size: 11.5 } },
    },
    y: {
      grid: { color: 'rgba(123, 77, 255, 0.06)' },
      border: { display: false },
      ticks: {
        color: '#8a8fb0',
        font: { family: "'Poppins', sans-serif", size: 11.5 },
        callback: (value) => compactINR(Number(value)),
        maxTicksLimit: 6,
      },
    },
  },
};

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
};

/* ==========================================================================
   MAIN COMPONENT
   ========================================================================== */

const Dashboard: React.FC = () => {
  const [period, setPeriod] = useState<Period>('week');
  const user = useSelector((state: RootState) => state.auth.user);

  const { labels, values, caption } = REVENUE[period];
  const periodTotal = useMemo(() => values.reduce((sum, v) => sum + v, 0), [values]);

  const chartData: ChartData<'line'> = useMemo(
    () => ({
      labels,
      datasets: [
        {
          label: 'Revenue',
          data: values,
          borderColor: BRAND.primary,
          borderWidth: 3,
          tension: 0.45,
          fill: true,
          backgroundColor: (context: ScriptableContext<'line'>) => {
            const { ctx, chartArea } = context.chart;
            if (!chartArea) return 'rgba(123, 77, 255, 0.12)';
            const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
            gradient.addColorStop(0, 'rgba(123, 77, 255, 0.28)');
            gradient.addColorStop(1, 'rgba(123, 77, 255, 0)');
            return gradient;
          },
          pointRadius: 0,
          pointHoverRadius: 6,
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: BRAND.primary,
          pointHoverBorderWidth: 3,
        },
      ],
    }),
    [labels, values]
  );

  const firstName = (user?.name ?? 'Admin').split(' ')[0];
  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="dashboard-page">
      {/* GREETING */}
      <div className="dash-header">
        <h1>
          {getGreeting()}, {firstName}
          <Sparkles size={26} color={BRAND.primary} style={{ opacity: 0.8 }} aria-hidden="true" />
        </h1>
        <p>{today} — here&apos;s your universe at a glance.</p>
      </div>

      {/* STAT CARDS */}
      <div className="stats-grid">
        {STATS.map((stat) => {
          const Icon = stat.icon;
          const TrendIcon = stat.trend >= 0 ? TrendingUp : TrendingDown;
          return (
            <div key={stat.label} className={`stat-card ${stat.highlight ? 'stat-card--highlight' : ''}`}>
              <div className="stat-card__top">
                <div className={`stat-card__icon stat-card__icon--${stat.tone}`}>
                  <Icon aria-hidden="true" />
                </div>
                <span className={`trend-chip ${stat.trend >= 0 ? 'trend-chip--up' : 'trend-chip--down'}`}>
                  <TrendIcon aria-hidden="true" />
                  {stat.trend >= 0 ? '+' : ''}
                  {stat.trend}%
                </span>
              </div>
              <div>
                <div className="stat-card__value">{stat.value}</div>
                <div className="stat-card__label">{stat.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* REVENUE CHART */}
      <div className="panel revenue-panel">
        <div className="panel__head">
          <div>
            <h2 className="panel__title">Revenue Overview</h2>
            <div className="revenue-total">
              <span className="revenue-total__value">{formatINR(periodTotal)}</span>
              <span className="trend-chip trend-chip--up">
                <TrendingUp aria-hidden="true" /> +22.4%
              </span>
            </div>
            <p className="panel__subtitle">{caption}</p>
          </div>

          <div className="filter-pills" role="tablist" aria-label="Revenue period">
            {PERIODS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={period === key}
                className={`filter-pill ${period === key ? 'filter-pill--active' : ''}`}
                onClick={() => setPeriod(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="chart-wrap">
          <Line data={chartData} options={chartOptions} />
        </div>
      </div>

      {/* UPCOMING BOOKINGS */}
      <div className="panel bookings-panel">
        <div className="panel__head">
          <div>
            <h2 className="panel__title">Upcoming Bookings</h2>
            <p className="panel__subtitle">Next consultations scheduled on the platform</p>
          </div>
          <Link to="/bookings" className="view-all">
            View All <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <div className="table-wrap">
          <table className="bookings-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Booking ID</th>
                <th>Service</th>
                <th>Astrologer</th>
                <th>Date &amp; Time</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {UPCOMING_BOOKINGS.map((booking, index) => (
                <tr key={booking.id}>
                  <td className="cell-primary" data-label="Customer">
                    <div className="customer-cell">
                      <span className={`customer-avatar customer-avatar--${index % 5}`}>
                        {getInitials(booking.customer)}
                      </span>
                      <strong>{booking.customer}</strong>
                    </div>
                  </td>
                  <td className="booking-id" data-label="Booking ID">
                    #{booking.id}
                  </td>
                  <td data-label="Service">{booking.service}</td>
                  <td data-label="Astrologer">{booking.astrologer}</td>
                  <td data-label="Date &amp; Time">{booking.datetime}</td>
                  <td className="amount-cell" data-label="Amount">
                    {formatINR(booking.amount)}
                  </td>
                  <td data-label="Status">
                    <span className={`status-pill ${STATUS_CLASS[booking.status]}`}>{booking.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
