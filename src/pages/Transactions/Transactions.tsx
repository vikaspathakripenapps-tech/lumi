import React, { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import {
  Search,
  Eye,
  Trash2,
  X,
  User as UserIcon,
  Mail,
  Sparkles,
  Hash,
  CreditCard,
  FileText,
  Calendar,
  Receipt,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { formatINR, getInitials } from '@/utils/helpers';
import './Transactions.scss';

/* ==========================================================================
   MOCK DATA — replace with the real "get transactions" API call
   ========================================================================== */

type TxnType = 'Booking' | 'Recharge' | 'Refund';
type TxnStatus = 'Success' | 'Pending' | 'Failed' | 'Refunded';

interface Transaction {
  id: string;
  user: string;
  email: string;
  type: TxnType;
  service: string;
  bookingId: string;
  method: string;
  amount: number;
  status: TxnStatus;
  date: string;
  gatewayRef: string;
}

const TXN_DATA: Transaction[] = [
  { id: 'TXN-90014', user: 'Rahul Khanna', email: 'rahul.khanna@gmail.com', type: 'Booking', service: 'Kundali Reading', bookingId: 'BK-2038', method: 'UPI', amount: 1499, status: 'Success', date: '05 Aug 2025, 4:32 PM', gatewayRef: 'pay_O8xKtL92mQzR4c' },
  { id: 'TXN-90013', user: 'Meera Joshi', email: 'meera.joshi@gmail.com', type: 'Recharge', service: 'Wallet Recharge', bookingId: '—', method: 'Credit Card', amount: 2000, status: 'Success', date: '05 Aug 2025, 1:10 PM', gatewayRef: 'pay_N7wJsK81lPyQ3b' },
  { id: 'TXN-90012', user: 'Aarav Sharma', email: 'aarav.sharma@gmail.com', type: 'Booking', service: 'Tarot Session', bookingId: 'BK-2036', method: 'Wallet', amount: 999, status: 'Pending', date: '05 Aug 2025, 11:45 AM', gatewayRef: 'wal_M6vHrJ70kOxP2a' },
  { id: 'TXN-90011', user: 'Sneha Verma', email: 'sneha.verma@gmail.com', type: 'Refund', service: 'Palm Reading', bookingId: 'BK-2029', method: 'UPI', amount: 799, status: 'Refunded', date: '04 Aug 2025, 6:20 PM', gatewayRef: 'rfnd_L5uGqI69jNwO1z' },
  { id: 'TXN-90010', user: 'Karan Mehta', email: 'karan.mehta@gmail.com', type: 'Booking', service: 'Vastu Consultation', bookingId: 'BK-2033', method: 'Net Banking', amount: 2999, status: 'Success', date: '04 Aug 2025, 3:05 PM', gatewayRef: 'pay_K4tFpH58iMvN0y' },
  { id: 'TXN-90009', user: 'Priya Patel', email: 'priya.patel@gmail.com', type: 'Booking', service: 'Horoscope Matching', bookingId: 'BK-2031', method: 'UPI', amount: 2199, status: 'Failed', date: '04 Aug 2025, 12:40 PM', gatewayRef: 'pay_J3sEoG47hLuM9x' },
  { id: 'TXN-90008', user: 'Ananya Iyer', email: 'ananya.iyer@gmail.com', type: 'Recharge', service: 'Wallet Recharge', bookingId: '—', method: 'UPI', amount: 500, status: 'Success', date: '03 Aug 2025, 9:15 PM', gatewayRef: 'pay_I2rDnF36gKtL8w' },
  { id: 'TXN-90007', user: 'Rohan Gupta', email: 'rohan.gupta@gmail.com', type: 'Booking', service: 'Numerology Session', bookingId: 'BK-2027', method: 'Debit Card', amount: 1199, status: 'Success', date: '03 Aug 2025, 5:50 PM', gatewayRef: 'pay_H1qCmE25fJsK7v' },
  { id: 'TXN-90006', user: 'Vikram Singh', email: 'vikram.singh@gmail.com', type: 'Booking', service: 'Kundali Reading', bookingId: 'BK-2024', method: 'UPI', amount: 1499, status: 'Failed', date: '03 Aug 2025, 10:25 AM', gatewayRef: 'pay_G0pBlD14eIrJ6u' },
  { id: 'TXN-90005', user: 'Ishita Rao', email: 'ishita.rao@gmail.com', type: 'Booking', service: 'Tarot Session', bookingId: 'BK-2022', method: 'Credit Card', amount: 999, status: 'Success', date: '02 Aug 2025, 8:00 PM', gatewayRef: 'pay_F9oAkC03dHqI5t' },
  { id: 'TXN-90004', user: 'Kavya Desai', email: 'kavya.desai@gmail.com', type: 'Refund', service: 'Horoscope Matching', bookingId: 'BK-2015', method: 'Credit Card', amount: 2199, status: 'Refunded', date: '02 Aug 2025, 2:35 PM', gatewayRef: 'rfnd_E8nZjB92cGpH4s' },
  { id: 'TXN-90003', user: 'Aditya Nair', email: 'aditya.nair@gmail.com', type: 'Booking', service: 'Palm Reading', bookingId: 'BK-2019', method: 'Wallet', amount: 799, status: 'Success', date: '01 Aug 2025, 7:10 PM', gatewayRef: 'wal_D7mYiA81bFoG3r' },
  { id: 'TXN-90002', user: 'Arjun Reddy', email: 'arjun.reddy@gmail.com', type: 'Recharge', service: 'Wallet Recharge', bookingId: '—', method: 'Net Banking', amount: 1000, status: 'Pending', date: '01 Aug 2025, 11:55 AM', gatewayRef: 'pay_C6lXhZ70aEnF2q' },
  { id: 'TXN-90001', user: 'Meera Joshi', email: 'meera.joshi@gmail.com', type: 'Booking', service: 'Kundali Reading', bookingId: 'BK-2012', method: 'UPI', amount: 1499, status: 'Success', date: '31 Jul 2025, 4:45 PM', gatewayRef: 'pay_B5kWgY69zDmE1p' },
];

const PAGE_SIZE = 6;

type StatusFilter = 'All' | TxnStatus;

const STATUS_FILTERS: StatusFilter[] = ['All', 'Success', 'Pending', 'Failed', 'Refunded'];

// Stable avatar colour per user (doesn't shift when the list is filtered)
const toneOf = (txn: Transaction) => txn.user.charCodeAt(0) % 5;

const TYPE_CLASS: Record<TxnType, string> = {
  Booking: 'type-badge--booking',
  Recharge: 'type-badge--recharge',
  Refund: 'type-badge--refund',
};

/* ==========================================================================
   MAIN COMPONENT
   ========================================================================== */

const Transactions: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>(TXN_DATA);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [page, setPage] = useState(1);
  const [viewTxn, setViewTxn] = useState<Transaction | null>(null);
  const [txnToDelete, setTxnToDelete] = useState<Transaction | null>(null);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return transactions.filter((txn) => {
      const matchesQuery =
        !query ||
        txn.id.toLowerCase().includes(query) ||
        txn.user.toLowerCase().includes(query) ||
        txn.service.toLowerCase().includes(query) ||
        txn.bookingId.toLowerCase().includes(query);
      const matchesStatus = statusFilter === 'All' || txn.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [transactions, search, statusFilter]);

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
        setTxnToDelete(null);
        setViewTxn(null);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = viewTxn || txnToDelete ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [viewTxn, txnToDelete]);

  const confirmDelete = () => {
    if (!txnToDelete) return;
    // TODO: replace with the real "delete transaction" API call
    setTransactions((prev) => prev.filter((txn) => txn.id !== txnToDelete.id));
    toast.success(`Transaction ${txnToDelete.id} has been deleted`);
    setTxnToDelete(null);
    setViewTxn(null);
  };

  // Simple GST breakup for the detail modal (amount is GST-inclusive)
  const gstOf = (amount: number) => Math.round((amount * 18) / 118);

  return (
    <div className="users-page">
      {/* TOOLBAR */}
      <div className="panel">
        <div className="users-toolbar">
          <div className="users-toolbar__left">
            <h2 className="panel__title">All Transactions</h2>
            <span className="count-chip">
              <Receipt size={13} aria-hidden="true" /> {filtered.length} transactions
            </span>
          </div>

          <div className="users-toolbar__right">
            <div className="search-box">
              <Search aria-hidden="true" />
              <input
                type="text"
                placeholder="Search by ID, user, service or booking…"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search transactions"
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
                  <th>Txn ID</th>
                  <th>User</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date &amp; Time</th>
                  <th className="th-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((txn) => (
                  <tr key={txn.id} onClick={() => setViewTxn(txn)}>
                    <td className="txn-id">#{txn.id}</td>
                    <td>
                      <div className="user-cell">
                        <span className={`user-avatar user-avatar--${toneOf(txn)}`}>
                          {getInitials(txn.user)}
                        </span>
                        <div>
                          <strong>{txn.user}</strong>
                          <span className="user-cell__id">{txn.service}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`type-badge ${TYPE_CLASS[txn.type]}`}>{txn.type}</span>
                    </td>
                    <td className={`amount-cell ${txn.type === 'Refund' ? 'amount-cell--negative' : ''}`}>
                      {txn.type === 'Refund' ? '-' : ''}
                      {formatINR(txn.amount)}
                    </td>
                    <td>
                      <span className={`status-pill status-pill--${txn.status.toLowerCase()}`}>
                        {txn.status}
                      </span>
                    </td>
                    <td className="txn-date">{txn.date}</td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="action-btn action-btn--view"
                          title="View Transaction"
                          aria-label={`View transaction ${txn.id}`}
                          onClick={(event) => {
                            event.stopPropagation();
                            setViewTxn(txn);
                          }}
                        >
                          <Eye />
                        </button>
                        <button
                          type="button"
                          className="action-btn action-btn--delete"
                          title="Delete Transaction"
                          aria-label={`Delete transaction ${txn.id}`}
                          onClick={(event) => {
                            event.stopPropagation();
                            setTxnToDelete(txn);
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
              <Receipt aria-hidden="true" />
            </div>
            <h3>No transactions found</h3>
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

      {/* ---------------- VIEW TRANSACTION MODAL ---------------- */}
      {viewTxn && (
        <div className="modal-overlay" onClick={() => setViewTxn(null)}>
          <div
            className="user-modal"
            role="dialog"
            aria-modal="true"
            aria-label={`Transaction ${viewTxn.id}`}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close"
              onClick={() => setViewTxn(null)}
              aria-label="Close"
            >
              <X />
            </button>

            <div className="user-modal__hero">
              <span className="txn-hero-icon">
                <Receipt aria-hidden="true" />
              </span>
              <h3 className={viewTxn.type === 'Refund' ? 'txn-amount--negative' : ''}>
                {viewTxn.type === 'Refund' ? '-' : ''}
                {formatINR(viewTxn.amount)}
              </h3>
              <span className="user-modal__id">#{viewTxn.id}</span>
              <div className="user-modal__badges">
                <span className={`type-badge ${TYPE_CLASS[viewTxn.type]}`}>{viewTxn.type}</span>
                <span className={`status-pill status-pill--${viewTxn.status.toLowerCase()}`}>
                  {viewTxn.status}
                </span>
              </div>
            </div>

            <div className="user-modal__grid">
              {[
                { icon: UserIcon, label: 'User', value: viewTxn.user },
                { icon: Mail, label: 'Email Address', value: viewTxn.email },
                { icon: Sparkles, label: 'Service', value: viewTxn.service },
                { icon: Hash, label: 'Booking ID', value: viewTxn.bookingId },
                { icon: CreditCard, label: 'Payment Method', value: viewTxn.method },
                { icon: FileText, label: 'Gateway Reference', value: viewTxn.gatewayRef },
                { icon: Calendar, label: 'Date & Time', value: viewTxn.date },
                { icon: Receipt, label: 'Transaction Type', value: viewTxn.type },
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

            <div className="amount-box">
              <div className="amount-box__row">
                <span>Base Amount</span>
                <span>{formatINR(viewTxn.amount - gstOf(viewTxn.amount))}</span>
              </div>
              <div className="amount-box__row">
                <span>GST (18%)</span>
                <span>{formatINR(gstOf(viewTxn.amount))}</span>
              </div>
              <div className="amount-box__row amount-box__row--total">
                <span>{viewTxn.type === 'Refund' ? 'Total Refunded' : 'Total Paid'}</span>
                <span>{formatINR(viewTxn.amount)}</span>
              </div>
            </div>

            <div className="user-modal__footer">
              <button
                type="button"
                className="btn-danger"
                onClick={() => setTxnToDelete(viewTxn)}
              >
                <Trash2 size={16} aria-hidden="true" /> Delete Transaction
              </button>
              <button type="button" className="btn-ghost" onClick={() => setViewTxn(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- DELETE CONFIRMATION MODAL ---------------- */}
      {txnToDelete && (
        <div className="modal-overlay" onClick={() => setTxnToDelete(null)}>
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
            <h3>Delete Transaction?</h3>
            <p>
              Are you sure you want to delete <strong>#{txnToDelete.id}</strong> of{' '}
              <strong>{txnToDelete.user}</strong>? This action cannot be undone.
            </p>
            <div className="confirm-modal__actions">
              <button type="button" className="btn-ghost" onClick={() => setTxnToDelete(null)}>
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

export default Transactions;
