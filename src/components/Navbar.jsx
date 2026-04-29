// ============================================================
//  NAVBAR COMPONENT
// ============================================================

import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { logout } from '../redux/authSlice.js';
import { clearBalance } from '../redux/bankSlice.js';
import { clearTransactions } from '../redux/transactionSlice.js';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  // Read user from Redux store to display their name
  const user = useSelector((state) => state.auth.user);

  const handleLogout = () => {
    // Dispatch multiple actions to clean up all state slices
    dispatch(logout());
    dispatch(clearBalance());
    dispatch(clearTransactions());
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        ◈ EbixBank
        <span>Digital Banking</span>
      </div>

      <div className="navbar-nav">
        <span
          className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}
          onClick={() => navigate('/dashboard')}
        >
          Dashboard
        </span>
        <span
          className={`nav-link ${isActive('/transactions') ? 'active' : ''}`}
          onClick={() => navigate('/transactions')}
        >
          Transactions
        </span>
        <span
          className={`nav-link ${isActive('/profile') ? 'active' : ''}`}
          onClick={() => navigate('/profile')}
        >
          Profile
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {user && (
          <span style={{ fontSize: '14px', color: 'var(--gray-400)' }}>
            {user.fullName}
          </span>
        )}
        <button className="btn-danger" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
}