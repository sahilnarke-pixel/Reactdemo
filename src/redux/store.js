// ============================================================
//  REDUX STORE
//  The single source of truth for the entire application state.
// ============================================================

import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice.js';
import bankReducer from './bankSlice.js';
import transactionReducer from './transactionSlice.js';

// ── configureStore ───────────────────────────────────────────
// Redux Toolkit's configureStore:
//   - Combines multiple slice reducers into one root reducer
//   - Automatically sets up Redux DevTools Extension
//   - Adds middleware (like redux-thunk for async) by default
//
// The "reducer" object defines the SHAPE of the global state:
// {
//   auth:         { isAuthenticated, user, error }
//   bank:         { balance }
//   transactions: { transactions, status, error }
// }

export const store = configureStore({
  reducer: {
    auth:         authReducer,
    bank:         bankReducer,
    transactions: transactionReducer,
  },
});

// TypeScript note: In a TS project, you'd export:
//   export type RootState = ReturnType<typeof store.getState>;
//   export type AppDispatch = typeof store.dispatch;