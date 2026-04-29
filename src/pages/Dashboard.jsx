// ============================================================
//  DASHBOARD PAGE
//  Role-based UI + Deposit/Withdraw functionality
// ============================================================

import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { deposit, withdraw } from '../redux/bankSlice.js';
import { addTransaction } from '../redux/transactionSlice.js';
import Navbar from '../components/Navbar.jsx';

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);

// ── STAT CARD ────────────────────────────────────────────────
function StatCard({ label, value, icon, color, delay }) {
  return (
    <div className={`card fade-in-delay-${delay}`} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <span style={{ fontSize: '13px', color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {label}
        </span>
        <span style={{ fontSize: '24px' }}>{icon}</span>
      </div>
      <div style={{ fontSize: '28px', fontFamily: 'DM Serif Display', color: color || 'var(--white)' }}>
        {value}
      </div>
    </div>
  );
}

// ── TRANSACTION FORM ─────────────────────────────────────────
function TransactionForm() {
  const dispatch = useDispatch();
  const balance = useSelector((state) => state.bank.balance);

  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('DEPOSIT'); // 'DEPOSIT' or 'WITHDRAW'
  const [message, setMessage] = useState(null); // success/error feedback

  const handleSubmit = () => {
    const parsedAmount = parseFloat(amount);

    // Basic validation
    if (!parsedAmount || parsedAmount <= 0) {
      setMessage({ text: 'Please enter a valid amount.', color: '#f87171' });
      return;
    }
    if (!description.trim()) {
      setMessage({ text: 'Please enter a description.', color: '#f87171' });
      return;
    }
    if (type === 'WITHDRAW' && parsedAmount > balance) {
      setMessage({ text: 'Insufficient balance!', color: '#f87171' });
      return;
    }

    // 1. Update balance in Redux (real-time, no re-render needed)
    if (type === 'DEPOSIT') {
      dispatch(deposit(parsedAmount));
    } else {
      dispatch(withdraw(parsedAmount));
    }

    // 2. Add transaction to Redux transaction list
    dispatch(addTransaction({
      id: 't' + Date.now(),
      type: type,
      amount: parsedAmount,
      description: description.trim(),
      date: new Date().toISOString().split('T')[0],
    }));

    // 3. Show success message
    setMessage({
      text: `${type === 'DEPOSIT' ? 'Deposited' : 'Withdrawn'} ${formatCurrency(parsedAmount)} successfully!`,
      color: '#4ade80',
    });

    // 4. Reset form
    setAmount('');
    setDescription('');

    // Clear message after 3 seconds
    setTimeout(() => setMessage(null), 3000);
  };

  return (
    <div className="card" style={{ marginTop: '24px' }}>
      <h2 style={{ fontSize: '20px', color: 'var(--white)', marginBottom: '20px' }}>
        Make a Transaction
      </h2>

      {/* Toggle DEPOSIT / WITHDRAW */}
      <div style={{
        display: 'flex',
        background: 'rgba(255,255,255,0.04)',
        borderRadius: 'var(--radius)',
        padding: '4px',
        marginBottom: '20px',
        border: '1px solid rgba(255,255,255,0.08)',
      }}>
        {['DEPOSIT', 'WITHDRAW'].map((t) => (
          <button
            key={t}
            onClick={() => { setType(t); setMessage(null); }}
            style={{
              flex: 1,
              padding: '10px',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '600',
              transition: 'all 0.2s',
              background: type === t
                ? t === 'DEPOSIT'
                  ? 'rgba(34,197,94,0.2)'
                  : 'rgba(239,68,68,0.2)'
                : 'transparent',
              color: type === t
                ? t === 'DEPOSIT' ? '#4ade80' : '#f87171'
                : 'var(--gray-400)',
              border: type === t
                ? `1px solid ${t === 'DEPOSIT' ? 'rgba(34,197,94,0.4)' : 'rgba(239,68,68,0.4)'}`
                : '1px solid transparent',
            }}
          >
            {t === 'DEPOSIT' ? '↓ Deposit' : '↑ Withdraw'}
          </button>
        ))}
      </div>

      {/* Amount Input */}
      <div className="form-group">
        <label className="form-label">Amount (₹)</label>
        <input
          type="number"
          className="form-input"
          placeholder="Enter amount e.g. 5000"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          min="1"
        />
      </div>

      {/* Description Input */}
      <div className="form-group">
        <label className="form-label">Description</label>
        <input
          type="text"
          className="form-input"
          placeholder="e.g. Salary, Rent, Shopping..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      {/* Submit Button */}
      <button
        onClick={handleSubmit}
        style={{
          width: '100%',
          padding: '14px',
          borderRadius: 'var(--radius)',
          fontSize: '15px',
          fontWeight: '600',
          transition: 'all 0.2s',
          background: type === 'DEPOSIT'
            ? 'linear-gradient(135deg, #22c55e, #4ade80)'
            : 'linear-gradient(135deg, #ef4444, #f87171)',
          color: 'white',
          cursor: 'pointer',
          border: 'none',
        }}
      >
        {type === 'DEPOSIT' ? '↓ Deposit Money' : '↑ Withdraw Money'}
      </button>

      {/* Success / Error Message */}
      {message && (
        <div style={{
          marginTop: '14px',
          padding: '12px 16px',
          borderRadius: 'var(--radius)',
          background: message.color === '#4ade80'
            ? 'rgba(34,197,94,0.1)'
            : 'rgba(239,68,68,0.1)',
          border: `1px solid ${message.color === '#4ade80'
            ? 'rgba(34,197,94,0.3)'
            : 'rgba(239,68,68,0.3)'}`,
          color: message.color,
          fontSize: '14px',
          fontWeight: '500',
          textAlign: 'center',
        }}>
          {message.text}
        </div>
      )}
    </div>
  );
}

// ── ADMIN PANEL ──────────────────────────────────────────────
function AdminPanel() {
  return (
    <div className="card fade-in-delay-3" style={{ marginTop: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '22px', color: 'var(--white)' }}>Admin Controls</h2>
        <span className="badge badge-admin">Admin Only</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
        {[
          { icon: '👥', label: 'Total Users', value: '3', sub: '+2 this month' },
          { icon: '📊', label: 'Total Deposits', value: '₹12.4L', sub: 'This quarter' },
          { icon: '⚠️', label: 'Flagged Accounts', value: '0', sub: 'All clear' },
        ].map((item) => (
          <div key={item.label} style={{
            padding: '20px',
            background: 'rgba(255,255,255,0.04)',
            borderRadius: 'var(--radius)',
            border: '1px solid rgba(255,255,255,0.06)',
          }}>
            <div style={{ fontSize: '28px', marginBottom: '8px' }}>{item.icon}</div>
            <div style={{ fontSize: '22px', fontFamily: 'DM Serif Display', color: 'var(--gold-400)', marginBottom: '4px' }}>
              {item.value}
            </div>
            <div style={{ fontSize: '13px', color: 'var(--gray-400)' }}>{item.label}</div>
            <div style={{ fontSize: '12px', color: 'var(--gray-400)', marginTop: '4px' }}>{item.sub}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── MAIN DASHBOARD ───────────────────────────────────────────
export default function Dashboard() {
  const navigate = useNavigate();

  const user    = useSelector((state) => state.auth.user);
  const balance = useSelector((state) => state.bank.balance);

  const isAdmin = user?.role === 'ADMIN';

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="page-container">
      <Navbar />

      <main className="main-content">
        {/* Page Header */}
        <div className="page-header fade-in">
          <h1>{greeting()}, {user?.fullName?.split(' ')[0]} 👋</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '8px' }}>
            <p style={{ color: 'var(--gray-400)' }}>Welcome to your EBIXBank dashboard</p>
            <span className={`badge badge-${isAdmin ? 'admin' : 'user'}`}>{user?.role}</span>
          </div>
        </div>

        {/* Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
          <StatCard
            label="Available Balance"
            value={formatCurrency(balance)}  // ← updates in real time from Redux
            icon="💰"
            color="var(--gold-400)"
            delay={1}
          />
          <StatCard label="Account Holder" value={user?.fullName} icon="👤" delay={2} />
          <StatCard label="Member Since"   value={user?.joined}   icon="📅" delay={3} />
        </div>

        {/* Transaction Form — shown for both USER and ADMIN */}
        <TransactionForm />

        {/* Role based section */}
        {isAdmin && <AdminPanel />}

        {/* Quick link to transaction history */}
        <div className="card" style={{ marginTop: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ color: 'var(--white)', marginBottom: '4px' }}>Transaction History</h3>
            <p style={{ color: 'var(--gray-400)', fontSize: '13px' }}>View all your past transactions</p>
          </div>
          <button className="btn-secondary" onClick={() => navigate('/transactions')}>
            View All →
          </button>
        </div>
      </main>
    </div>
  );
}