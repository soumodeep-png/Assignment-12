import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { loadFromStorage, STORAGE_KEYS } from '../../utils/storage';

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ email, password, name }, { rejectWithValue }) => {
    await new Promise((res) => setTimeout(res, 550));

    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return rejectWithValue('Please enter a valid email address.');
    }
    if (!password || password.trim().length < 4) {
      return rejectWithValue('Password must be at least 4 characters.');
    }
    if (password.trim().toLowerCase() === 'fail') {
      return rejectWithValue('Invalid credentials (simulated rejection for password "fail").');
    }

    const displayName =
      name?.trim() ||
      cleanEmail
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());

    return {
      user: {
        id: `USR-${cleanEmail.length * 101}`,
        name: displayName,
        email: cleanEmail,
        role: 'Customer',
      },
      token: `sim_jwt_${btoa(cleanEmail).slice(0, 16)}_${Date.now().toString(36)}`,
    };
  }
);

const persistedAuth = loadFromStorage(STORAGE_KEYS.AUTH, null);

const initialState = {
  user: persistedAuth?.user || null,
  token: persistedAuth?.token || null,
  isAuthenticated: Boolean(persistedAuth?.token),
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logoutUser(state) {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.status = 'idle';
      state.error = null;
    },
    clearAuthError(state) {
      state.error = null;
      if (state.status === 'failed') {
        state.status = 'idle';
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error.message || 'Authentication failed';
      });
  },
});

export const { logoutUser, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
