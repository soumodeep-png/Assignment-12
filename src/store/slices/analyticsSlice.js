import { createSlice } from '@reduxjs/toolkit';

const MAX_LOG_ENTRIES = 60;

const initialState = {
  logs: [],
  totalDispatched: 0,
  asyncPending: 0,
  asyncFulfilled: 0,
  asyncRejected: 0,
};

const analyticsSlice = createSlice({
  name: 'analytics',
  initialState,
  reducers: {
    recordAction(state, action) {
      const entry = action.payload;
      state.totalDispatched += 1;
      if (entry.phase === 'pending') state.asyncPending += 1;
      else if (entry.phase === 'fulfilled') state.asyncFulfilled += 1;
      else if (entry.phase === 'rejected') state.asyncRejected += 1;

      state.logs.unshift(entry);
      if (state.logs.length > MAX_LOG_ENTRIES) {
        state.logs.length = MAX_LOG_ENTRIES;
      }
    },
    clearActionLogs(state) {
      state.logs = [];
      state.totalDispatched = 0;
      state.asyncPending = 0;
      state.asyncFulfilled = 0;
      state.asyncRejected = 0;
    },
  },
});

export const { recordAction, clearActionLogs } = analyticsSlice.actions;
export default analyticsSlice.reducer;
