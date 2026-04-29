// ============================================================
//  PROFILE PAGE
//  Reads all data exclusively from Redux store (no local state)
// ============================================================

import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);

export default function Profile() {
  const navigate = useNavigate();

  // All data comes from Redux — no props, no API calls needed here
  // The store already has everything from the login flow
  const user    = useSelector((state) => state.auth.user);
  const balance = useSelector((state) => state.bank.balance);
  const txCount = useSelector((state) => state.transactions.transactions.length);

  const isAdmin = user?.role === 'ADMIN';

  // Field row helper
  const Field = ({ label, value, valueColor }) => (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '14px 0',
      borderBottom: '1px solid rgba(255,255,255,0.05)',
    }}>
      <span style={{ fontSize: '13px', color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {label}
      </span>
      <span style={{ color: valueColor || 'var(--white)', fontWeight: '500' }}>
        {value}
      </span>
    </div>
  );

  return (
    <div className="page-container">
      <Navbar />

      <main className="main-content" style={{ maxWidth: '680px' }}>
        <div className="page-header fade-in">
          <h1>My Profile</h1>
          <p>Your account information from our records</p>
        </div>

        {/* Avatar + name */}
        <div className="card fade-in-delay-1" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '24px',
          marginBottom: '20px',
        }}>
          <div style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--gold-400), var(--navy-600))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '32px',
            color: 'var(--white)',
            fontFamily: 'DM Serif Display',
            flexShrink: 0,
          }}>
            {user?.fullName?.[0]}
          </div>
          <div>
            <h2 style={{ fontSize: '26px', color: 'var(--white)', marginBottom: '8px' }}>
              {user?.fullName}
            </h2>
            <span className={`badge badge-${isAdmin ? 'admin' : 'user'}`}>
              {user?.role}
            </span>
          </div>
        </div>

        {/* Details card — all from Redux store */}
        <div className="card fade-in-delay-2" style={{ marginBottom: '20px' }}>
          <h3 style={{ color: 'var(--gold-400)', fontSize: '16px', marginBottom: '4px' }}>
            Account Details
          </h3>
          <p style={{ fontSize: '12px', color: 'var(--gray-400)', marginBottom: '16px' }}>
            Source: Redux Store → state.auth.user
          </p>
          <Field label="Username"     value={`@${user?.username}`} valueColor="var(--gold-300)" />
          <Field label="Full Name"    value={user?.fullName} />
          <Field label="Email"        value={user?.email} />
          <Field label="Role"         value={user?.role} valueColor={isAdmin ? 'var(--gold-300)' : '#4ade80'} />
          <Field label="Member Since" value={user?.joined} />
          <Field label="User ID"      value={`#${user?.id}00${user?.id}`} />
        </div>

        {/* Financial summary — from multiple Redux slices */}
        <div className="card fade-in-delay-3" style={{ marginBottom: '24px' }}>
          <h3 style={{ color: 'var(--gold-400)', fontSize: '16px', marginBottom: '4px' }}>
            Financial Summary
          </h3>
          <p style={{ fontSize: '12px', color: 'var(--gray-400)', marginBottom: '16px' }}>
            Source: Redux Store → state.bank + state.transactions
          </p>
          <Field label="Current Balance" value={formatCurrency(balance)} valueColor="var(--gold-400)" />
          <Field label="Transactions Loaded" value={txCount > 0 ? `${txCount} records` : 'Visit Transactions page'} />
        </div>

        {/* Navigation */}
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn-secondary" onClick={() => navigate('/dashboard')}>
            ← Back to Dashboard
          </button>
          <button className="btn-secondary" onClick={() => navigate('/transactions')}>
            View Transactions →
          </button>
        </div>
      </main>
    </div>
  );
}