// ============================================================
//  TRANSACTION SLICE
//  Demonstrates: createAsyncThunk for async API simulation
// ============================================================

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// ── SIMULATED TRANSACTION DATA ───────────────────────────────
const MOCK_TRANSACTIONS = {
  1: [ // Admin
    { id: 't1', type: 'DEPOSIT',  amount: 500000, description: 'Salary Credit',       date: '2025-04-01' },
    { id: 't2', type: 'WITHDRAW', amount: 25000,  description: 'Office Supplies',      date: '2025-04-05' },
    { id: 't3', type: 'DEPOSIT',  amount: 150000, description: 'Bonus',                date: '2025-04-10' },
    { id: 't4', type: 'WITHDRAW', amount: 8000,   description: 'Software Subscription',date: '2025-04-15' },
    { id: 't5', type: 'WITHDRAW', amount: 45000,  description: 'Vendor Payment',       date: '2025-04-20' },
  ],
  2: [ // Sahil
    { id: 't1', type: 'DEPOSIT',  amount: 35000,  description: 'Stipend',       date: '2025-04-01' },
    { id: 't2', type: 'WITHDRAW', amount: 5500,   description: 'Food & Dining', date: '2025-04-03' },
    { id: 't3', type: 'DEPOSIT',  amount: 8000,   description: 'Freelance',     date: '2025-04-08' },
    { id: 't4', type: 'WITHDRAW', amount: 2200,   description: 'Commute Pass',  date: '2025-04-12' },
    { id: 't5', type: 'WITHDRAW', amount: 3000,   description: 'Spotify + OTT', date: '2025-04-18' },
  ],
  3: [ // Priya
    { id: 't1', type: 'DEPOSIT',  amount: 60000,  description: 'Salary',         date: '2025-04-01' },
    { id: 't2', type: 'WITHDRAW', amount: 18000,  description: 'Rent',           date: '2025-04-03' },
    { id: 't3', type: 'DEPOSIT',  amount: 5000,   description: 'Referral Bonus', date: '2025-04-11' },
    { id: 't4', type: 'WITHDRAW', amount: 1500,   description: 'Electricity',    date: '2025-04-14' },
  ],
};

// ── createAsyncThunk ─────────────────────────────────────────
// This is Redux Toolkit's way to handle async operations (API calls).
//
// Syntax: createAsyncThunk(actionTypePrefix, asyncPayloadCreator)
//
// It automatically dispatches 3 lifecycle actions:
//   1. "transactions/fetchTransactions/pending"   → loading starts
//   2. "transactions/fetchTransactions/fulfilled" → data arrived
//   3. "transactions/fetchTransactions/rejected"  → something went wrong
//
// The asyncPayloadCreator is the async function that does the work.
// Whatever it returns becomes action.payload in the fulfilled case.
export const fetchTransactions = createAsyncThunk(
  'transactions/fetchTransactions',  // action type prefix

  async (userId) => {
    // Simulate a real API call with a 1.5s delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Simulate occasional random failure (10% chance)
    if (Math.random() < 0.1) {
      throw new Error('Network error — please try again.');
    }

    // Return data (becomes action.payload when fulfilled)
    return MOCK_TRANSACTIONS[userId] ?? [];
  }
);

// ── INITIAL STATE ────────────────────────────────────────────
const initialState = {
  transactions: [],
  status: 'idle',    // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
};

// ── SLICE ────────────────────────────────────────────────────
const transactionSlice = createSlice({
  name: 'transactions',
  initialState,

  reducers: {
    // Clear transactions on logout
    clearTransactions(state) {
      state.transactions = [];
      state.status = 'idle';
      state.error = null;
    },
    addTransaction(state, action) {
    state.transactions.unshift(action.payload); // adds to top of list
  },
  },

  // extraReducers handles actions defined OUTSIDE this slice —
  // specifically the 3 auto-generated actions from createAsyncThunk.
  extraReducers: (builder) => {
    builder
      // When the async call starts:
      .addCase(fetchTransactions.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      // When the async call succeeds:
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.transactions = action.payload;  // The returned data
      })
      // When the async call fails:
      .addCase(fetchTransactions.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      });
  },
});

export const { clearTransactions, addTransaction } = transactionSlice.actions;
export default transactionSlice.reducer;