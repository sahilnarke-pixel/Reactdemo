// ============================================================
//  BANK SLICE
//  Manages: account balance per user
// ============================================================

import { createSlice } from '@reduxjs/toolkit';

// Simulated per-user balances (keyed by user ID)
const BALANCES = {
  1: 2500000,   // Admin: ₹25,00,000
  2: 87450,     // Sahil: ₹87,450
  3: 215300,    // Priya: ₹2,15,300
};

const initialState = {
  balance: 0,
};

const bankSlice = createSlice({
  name: 'bank',
  initialState,
  reducers: {
    // Called after login to load the user's balance
    setBalance(state, action) {
      state.balance = action.payload;
    },

    // Reset balance on logout
    clearBalance(state) {
      state.balance = 0;
    },

    // Add money to balance
    deposit(state, action) {
      state.balance += action.payload;
    },

    // Deduct money from balance
    withdraw(state, action) {
      if (action.payload > state.balance) return; // prevent negative balance
      state.balance -= action.payload;
    },
  },
});

export const { setBalance, clearBalance, deposit, withdraw } = bankSlice.actions;
export default bankSlice.reducer;

// Helper to get balance for a user ID
export function getBalanceForUser(userId) {
  return BALANCES[userId] ?? 50000;
}