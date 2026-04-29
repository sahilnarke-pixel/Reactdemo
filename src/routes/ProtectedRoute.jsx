// ============================================================
//  PROTECTED ROUTE
//  Guards routes — redirects to /login if not authenticated.
// ============================================================

import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

// ── How ProtectedRoute works ─────────────────────────────────
// 1. Reads isAuthenticated from the Redux auth slice
// 2. If true  → renders whatever children were passed in
// 3. If false → redirects to /login using React Router's <Navigate>
//
// Usage in App.jsx:
//   <Route path="/dashboard" element={
//     <ProtectedRoute><Dashboard /></ProtectedRoute>
//   } />

export default function ProtectedRoute({ children }) {
  // useSelector reads a value from the Redux store.
  // The selector function receives the entire state object.
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  if (!isAuthenticated) {
    // replace={true} replaces current history entry so user can't
    // click Back to get to the protected page
    return <Navigate to="/login" replace />;
  }

  return children;
}