// ============================================================
//  TRANSACTIONS PAGE
//  Demonstrates: useEffect + createAsyncThunk + loading states
// ============================================================

import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchTransactions } from '../redux/transactionSlice.js';
import Navbar from '../components/Navbar.jsx';

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);

const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

// ── TRANSACTION ROW ──────────────────────────────────────────
function TransactionRow({ tx, index }) {
  const isDeposit = tx.type === 'DEPOSIT';

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '16px 20px',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        animation: `fadeInUp 0.3s ease ${index * 0.06}s both`,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {/* Icon */}
        <div style={{
          width: '44px',
          height: '44px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '18px',
          background: isDeposit
            ? 'rgba(34,197,94,0.12)'
            : 'rgba(239,68,68,0.12)',
          border: `1px solid ${isDeposit ? 'rgba(34,197,94,0.25)' : 'rgba(239,68,68,0.25)'}`,
          flexShrink: 0,
        }}>
          {isDeposit ? '↓' : '↑'}
        </div>

        {/* Details */}
        <div>
          <div style={{ fontWeight: '500', color: 'var(--white)', marginBottom: '2px' }}>
            {tx.description}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--gray-400)' }}>
            {formatDate(tx.date)} &nbsp;·&nbsp;
            <span style={{
              color: isDeposit ? '#4ade80' : '#f87171',
              fontWeight: '600',
            }}>
              {tx.type}
            </span>
          </div>
        </div>
      </div>

      {/* Amount */}
      <div style={{
        fontSize: '17px',
        fontWeight: '600',
        color: isDeposit ? '#4ade80' : '#f87171',
        fontFamily: 'DM Serif Display',
      }}>
        {isDeposit ? '+' : '−'}{formatCurrency(tx.amount)}
      </div>
    </div>
  );
}

// ── MAIN COMPONENT ───────────────────────────────────────────
export default function Transactions() {
  const dispatch = useDispatch();

  // Read from two slices simultaneously
  const user         = useSelector((state) => state.auth.user);
  const transactions = useSelector((state) => state.transactions.transactions);
  const status       = useSelector((state) => state.transactions.status);
  const error        = useSelector((state) => state.transactions.error);

  // ── useEffect ────────────────────────────────────────────
  // When this component mounts, dispatch the async thunk.
  // The thunk handles: API call → loading state → store update.
  // Dependency array [user?.id] means: re-fetch if user changes.
  useEffect(() => {
    // Only fetch if we have a user AND haven't fetched yet
    if (user && status === 'idle') {
      // dispatch(fetchTransactions(userId)) triggers:
      //   1. pending  → status = 'loading'
      //   2. fulfilled → status = 'succeeded', transactions = data
      dispatch(fetchTransactions(user.id));
    }
  }, [user, status, dispatch]);

  // Calculate summary stats
  const deposits  = transactions.filter((t) => t.type === 'DEPOSIT');
  const withdraws = transactions.filter((t) => t.type === 'WITHDRAW');
  const totalIn   = deposits.reduce((sum, t) => sum + t.amount, 0);
  const totalOut  = withdraws.reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="page-container">
      <Navbar />

      <main className="main-content">
        <div className="page-header fade-in">
          <h1>Transactions</h1>
          <p>Your complete transaction history</p>
        </div>

        {/* Summary Cards */}
        {status === 'succeeded' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
            {[
              { label: 'Total Transactions', value: transactions.length, icon: '📊', color: 'var(--white)' },
              { label: 'Total Deposits', value: formatCurrency(totalIn), icon: '📈', color: '#4ade80' },
              { label: 'Total Withdrawals', value: formatCurrency(totalOut), icon: '📉', color: '#f87171' },
            ].map((stat, i) => (
              <div
                key={stat.label}
                className="card"
                style={{ animation: `fadeInUp 0.35s ease ${i * 0.07}s both` }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {stat.label}
                  </span>
                  <span>{stat.icon}</span>
                </div>
                <div style={{ fontSize: '24px', fontFamily: 'DM Serif Display', color: stat.color }}>
                  {stat.value}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Transaction List */}
        <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
          <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
            <h3 style={{ color: 'var(--white)', fontSize: '17px' }}>Transaction History</h3>
          </div>

          {/* LOADING STATE — shown while async thunk is pending */}
          {status === 'loading' && (
            <div className="loading-container">
              <div className="spinner" />
              <p>Fetching your transactions...</p>
            </div>
          )}

          {/* ERROR STATE */}
          {status === 'failed' && (
            <div style={{ padding: '40px', textAlign: 'center' }}>
              <div style={{ fontSize: '32px', marginBottom: '12px' }}>⚠️</div>
              <p style={{ color: '#f87171', marginBottom: '16px' }}>{error}</p>
              <button
                className="btn-secondary"
                onClick={() => dispatch(fetchTransactions(user.id))}
              >
                Retry
              </button>
            </div>
          )}

          {/* SUCCESS STATE — transactions rendered from Redux store */}
          {status === 'succeeded' && (
            transactions.length === 0 ? (
              <div className="loading-container">
                <p>No transactions found.</p>
              </div>
            ) : (
              <div>
                {transactions.map((tx, i) => (
                  <TransactionRow key={tx.id} tx={tx} index={i} />
                ))}
              </div>
            )
          )}
        </div>
      </main>
    </div>
  );
}