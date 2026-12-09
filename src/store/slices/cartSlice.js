import { createSlice } from '@reduxjs/toolkit';
import { loadFromStorage, STORAGE_KEYS } from '../../utils/storage';
import { placeOrder } from './ordersSlice';

export const PROMO_CODES = {
  SAVE10: { code: 'SAVE10', rate: 0.1, label: '10% Off (SAVE10)' },
  REDUX20: { code: 'REDUX20', rate: 0.2, label: '20% Off (REDUX20)' },
};

const persistedCart = loadFromStorage(STORAGE_KEYS.CART, {
  items: [],
  promoCode: '',
});

const initialState = {
  items: Array.isArray(persistedCart?.items) ? persistedCart.items : [],
  promoCode: typeof persistedCart?.promoCode === 'string' ? persistedCart.promoCode : '',
  promoError: null,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action) {
      const { product, quantity = 1 } = action.payload?.product
        ? action.payload
        : { product: action.payload, quantity: 1 };

      if (!product || !product.id) return;

      const existing = state.items.find((item) => item.id === product.id);
      if (existing) {
        existing.quantity += Math.max(1, quantity);
      } else {
        state.items.push({
          id: product.id,
          title: product.title,
          price: Number(product.price),
          image: product.image,
          category: product.category,
          quantity: Math.max(1, quantity),
        });
      }
    },
    removeFromCart(state, action) {
      const productId = action.payload;
      state.items = state.items.filter((item) => item.id !== productId);
    },
    updateQuantity(state, action) {
      const { id, quantity } = action.payload;
      const qty = Number(quantity);
      if (qty <= 0) {
        state.items = state.items.filter((item) => item.id !== id);
        return;
      }
      const existing = state.items.find((item) => item.id === id);
      if (existing) {
        existing.quantity = qty;
      }
    },
    incrementQuantity(state, action) {
      const existing = state.items.find((item) => item.id === action.payload);
      if (existing) {
        existing.quantity += 1;
      }
    },
    decrementQuantity(state, action) {
      const existing = state.items.find((item) => item.id === action.payload);
      if (!existing) return;
      if (existing.quantity <= 1) {
        state.items = state.items.filter((item) => item.id !== action.payload);
      } else {
        existing.quantity -= 1;
      }
    },
    applyPromoCode(state, action) {
      const normalized = (action.payload || '').trim().toUpperCase();
      if (!normalized) {
        state.promoCode = '';
        state.promoError = null;
        return;
      }
      if (PROMO_CODES[normalized]) {
        state.promoCode = normalized;
        state.promoError = null;
      } else {
        state.promoError = `Invalid code "${normalized}". Try SAVE10 or REDUX20.`;
      }
    },
    clearPromoCode(state) {
      state.promoCode = '';
      state.promoError = null;
    },
    clearCart(state) {
      state.items = [];
      state.promoCode = '';
      state.promoError = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(placeOrder.fulfilled, (state) => {
      state.items = [];
      state.promoCode = '';
      state.promoError = null;
    });
  },
});

export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  incrementQuantity,
  decrementQuantity,
  applyPromoCode,
  clearPromoCode,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
