// ============================================================
//  LOGIN PAGE
//  Uses Formik for form state + validation, Redux for auth state
// ============================================================

import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useFormik } from 'formik';
import { login, setAuthError, authenticateUser } from '../redux/authSlice.js';
import { setBalance, getBalanceForUser } from '../redux/bankSlice.js';

// ── VALIDATION FUNCTION ──────────────────────────────────────
// Formik calls this on every form change/submit.
// Return an errors object: { fieldName: 'error message' }
// Empty object = form is valid.
function validate(values) {
  const errors = {};

  if (!values.username.trim()) {
    errors.username = 'Username is required';
  } else if (values.username.length < 3) {
    errors.username = 'At least 3 characters';
  }

  if (!values.password) {
    errors.password = 'Password is required';
  } else if (values.password.length < 6) {
    errors.password = 'Password must be at least 6 characters';
  }

  return errors;
}

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Read auth state from Redux store
  const { isAuthenticated, error } = useSelector((state) => state.auth);

  // If already logged in, redirect to dashboard
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  // ── useFormik HOOK ───────────────────────────────────────
  // Formik manages all form state in one place:
  //   values      → current field values
  //   errors      → validation error messages
  //   touched     → which fields the user has interacted with
  //   handleChange/handleBlur → wired to input onChange/onBlur
  //   handleSubmit → wraps your onSubmit with validation logic
  const formik = useFormik({
    initialValues: {
      username: '',
      password: '',
    },
    validate,
    onSubmit: (values) => {
      // Check credentials against the hardcoded user list
      const matchedUser = authenticateUser(values.username, values.password);

      if (matchedUser) {
        // Dispatch login action → updates Redux auth state
        dispatch(login(matchedUser));

        // Also load this user's balance into Redux
        const balance = getBalanceForUser(matchedUser.id);
        dispatch(setBalance(balance));

        // Navigate to dashboard (also triggered by useEffect above)
        navigate('/dashboard');
      } else {
        // Dispatch error action → shows error message
        dispatch(setAuthError('Invalid username or password'));
      }
    },
  });

  return (
    <div className="page-container" style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      padding: '20px',
      background: `
        radial-gradient(ellipse at 20% 50%, rgba(201,168,76,0.06) 0%, transparent 60%),
        radial-gradient(ellipse at 80% 20%, rgba(17,34,64,0.8) 0%, transparent 60%),
        var(--navy-950)
      `,
    }}>
      <div style={{ width: '100%', maxWidth: '420px' }}>

        {/* Brand */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }} className="fade-in">
          <div style={{ fontSize: '48px', color: 'var(--gold-400)', marginBottom: '12px' }}>◈</div>
          <h1 style={{ fontSize: '32px', color: 'var(--white)', marginBottom: '8px' }}>EBIXBank</h1>
          <p style={{ color: 'var(--gray-400)', fontSize: '15px' }}>Sign in to your account</p>
        </div>

        {/* Login Card */}
        <div className="card fade-in-delay-1">

          {/* Auth error from Redux */}
          {error && (
            <div style={{
              background: 'rgba(239,68,68,0.1)',
              border: '1px solid rgba(239,68,68,0.25)',
              borderRadius: 'var(--radius)',
              padding: '12px 16px',
              marginBottom: '20px',
              color: '#f87171',
              fontSize: '14px',
            }}>
              ⚠ {error}
            </div>
          )}

          {/* 
            FORMIK PATTERN:
            We don't use <form> with action/method.
            Instead, formik.handleSubmit wraps our onSubmit.
            Each input is connected via formik.getFieldProps(name),
            which returns: { name, value, onChange, onBlur }
          */}
          <form onSubmit={formik.handleSubmit} noValidate>

            <div className="form-group">
              <label className="form-label" htmlFor="username">Username</label>
              <input
                id="username"
                type="text"
                className="form-input"
                placeholder="e.g. sahil"
                {...formik.getFieldProps('username')}
                // spread gives us: name, value, onChange, onBlur
              />
              {/* Show error only if field was touched AND has error */}
              {formik.touched.username && formik.errors.username && (
                <div className="form-error">{formik.errors.username}</div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                className="form-input"
                placeholder="Enter password"
                {...formik.getFieldProps('password')}
              />
              {formik.touched.password && formik.errors.password && (
                <div className="form-error">{formik.errors.password}</div>
              )}
            </div>

            <button
              type="submit"
              className="btn-primary"
              disabled={formik.isSubmitting}
            >
              {formik.isSubmitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Demo credentials */}
          <div style={{
            marginTop: '28px',
            padding: '16px',
            background: 'rgba(255,255,255,0.03)',
            borderRadius: 'var(--radius)',
            border: '1px solid rgba(255,255,255,0.06)',
          }}>
            <p style={{ fontSize: '12px', color: 'var(--gray-400)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Demo Accounts
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {[
                { label: 'Admin', user: 'admin', pass: 'admin123', role: 'ADMIN' },
                { label: 'User', user: 'sahil', pass: 'sahil123', role: 'USER' },
              ].map((acc) => (
                <div
                  key={acc.user}
                  onClick={() => {
                    formik.setFieldValue('username', acc.user);
                    formik.setFieldValue('password', acc.pass);
                  }}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    transition: 'background 0.2s',
                    background: 'rgba(255,255,255,0.02)',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                >
                  <span style={{ fontSize: '13px', color: 'var(--gray-300)' }}>
                    {acc.user} / {acc.pass}
                  </span>
                  <span className={`badge badge-${acc.role.toLowerCase()}`}>{acc.role}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}