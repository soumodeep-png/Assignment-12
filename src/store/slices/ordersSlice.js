import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { loadFromStorage, STORAGE_KEYS } from '../../utils/storage';

export const placeOrder = createAsyncThunk(
  'orders/placeOrder',
  async (
    { customer, shippingAddress, payment, items, totals, simulateFailure = false },
    { rejectWithValue }
  ) => {
    await new Promise((res) => setTimeout(res, 750));

    if (simulateFailure || payment?.cardNumber?.replace(/\s+/g, '').endsWith('0000')) {
      return rejectWithValue(
        'Payment authorization declined. Please verify your card details or disable failure simulation.'
      );
    }

    if (!items || items.length === 0) {
      return rejectWithValue('Cannot place an order with an empty cart.');
    }

    const orderId = `ORD-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    return {
      id: orderId,
      createdAt: new Date().toISOString(),
      status: 'Confirmed',
      customer,
      shippingAddress,
      paymentSummary: {
        method: 'Card',
        last4: payment?.cardNumber ? payment.cardNumber.replace(/\s+/g, '').slice(-4) : '4242',
      },
      items: items.map((item) => ({ ...item })),
      totals: { ...totals },
    };
  }
);

const persistedOrders = loadFromStorage(STORAGE_KEYS.ORDERS, []);

const initialState = {
  items: Array.isArray(persistedOrders) ? persistedOrders : [],
  latestOrderId: null,
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
};

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearOrderStatus(state) {
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items.unshift(action.payload);
        state.latestOrderId = action.payload.id;
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error.message || 'Order submission failed';
      });
  },
});

export const { clearOrderStatus } = ordersSlice.actions;
export default ordersSlice.reducer;
