import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setupStore } from '../store';
import {
  fetchProducts,
  setSearchQuery,
  setMinRating,
  setMaxPrice,
  selectAllProducts,
  selectProductById,
} from '../slices/productsSlice';
import {
  addToCart,
  incrementQuantity,
  decrementQuantity,
  removeFromCart,
  applyPromoCode,
} from '../slices/cartSlice';
import { loginUser, logoutUser } from '../slices/authSlice';
import { placeOrder } from '../slices/ordersSlice';
import { setSelectedCategory, setSortBy } from '../slices/preferencesSlice';
import { selectFilteredProducts, selectCartTotals, selectOrderById } from '../selectors';
import { STORAGE_KEYS } from '../../utils/storage';

const MOCK_PRODUCTS = [
  {
    id: 1,
    title: 'Wireless Noise Cancelling Headphones',
    price: 120,
    description: 'Studio sound quality with active noise cancelling.',
    category: 'electronics',
    image: 'https://example.com/1.png',
    rating: { rate: 4.7, count: 210 },
  },
  {
    id: 2,
    title: 'Minimalist Gold Bracelet',
    price: 250,
    description: '18k plated gold bracelet for everyday wear.',
    category: 'jewelery',
    image: 'https://example.com/2.png',
    rating: { rate: 4.2, count: 80 },
  },
  {
    id: 3,
    title: 'Cotton Crewneck Tee',
    price: 25,
    description: 'Soft organic cotton shirt.',
    category: "men's clothing",
    image: 'https://example.com/3.png',
    rating: { rate: 3.5, count: 45 },
  },
];

describe('NovaCart Redux Toolkit Store', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  describe('productsSlice & createEntityAdapter + createAsyncThunk', () => {
    it('handles fetchProducts.pending and fetchProducts.fulfilled with normalized entities', async () => {
      vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
        ok: true,
        json: async () => MOCK_PRODUCTS,
      });

      const store = setupStore();
      const promise = store.dispatch(fetchProducts());

      expect(store.getState().products.status).toBe('loading');
      await promise;

      const state = store.getState();
      expect(state.products.status).toBe('succeeded');
      expect(selectAllProducts(state)).toHaveLength(3);
      expect(selectProductById(state, 2)?.title).toBe('Minimalist Gold Bracelet');
      expect(state.products.categories).toEqual(['electronics', 'jewelery', "men's clothing"]);
    });

    it('handles fetchProducts.rejected when API fails or simulated error is triggered', async () => {
      const store = setupStore();
      await store.dispatch(fetchProducts({ simulateError: true }));

      const state = store.getState();
      expect(state.products.status).toBe('failed');
      expect(state.products.error).toContain('Simulated Fake Store API failure');
    });
  });

  describe('Memoized Selectors: selectFilteredProducts & selectCartTotals', () => {
    it('filters by category, search, rating, maxPrice and sorts deterministically', async () => {
      vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
        ok: true,
        json: async () => MOCK_PRODUCTS,
      });

      const store = setupStore();
      await store.dispatch(fetchProducts());

      // All products sorted by price descending
      store.dispatch(setSortBy('price-desc'));
      let filtered = selectFilteredProducts(store.getState());
      expect(filtered.map((p) => p.id)).toEqual([2, 1, 3]);

      // Filter by minRating 4.0 and maxPrice 150
      store.dispatch(setMinRating(4.0));
      store.dispatch(setMaxPrice(150));
      filtered = selectFilteredProducts(store.getState());
      expect(filtered.map((p) => p.id)).toEqual([1]);

      // Category + search query
      store.dispatch(setMinRating(0));
      store.dispatch(setMaxPrice(1000));
      store.dispatch(setSelectedCategory('jewelery'));
      store.dispatch(setSearchQuery('bracelet'));
      filtered = selectFilteredProducts(store.getState());
      expect(filtered.map((p) => p.id)).toEqual([2]);
    });

    it('computes subtotal, promo discount, VIP discount, shipping, 8% tax, and finalPrice', () => {
      const store = setupStore();

      // Add $120 item -> subtotal 120, shipping 12 (< $150), tax 9.60, final 141.60
      store.dispatch(addToCart({ product: MOCK_PRODUCTS[0], quantity: 1 }));
      let totals = selectCartTotals(store.getState());
      expect(totals.subtotal).toBe(120);
      expect(totals.totalDiscount).toBe(0);
      expect(totals.shipping).toBe(12);
      expect(totals.tax).toBe(9.6);
      expect(totals.finalPrice).toBe(141.6);

      // Increment to 2 ($240) + apply SAVE10 (10% = $24) + VIP 5% ($12) => discounted = $204
      store.dispatch(incrementQuantity(1));
      store.dispatch(applyPromoCode('SAVE10'));
      totals = selectCartTotals(store.getState());
      expect(totals.subtotal).toBe(240);
      expect(totals.promoDiscount).toBe(24);
      expect(totals.vipDiscount).toBe(12);
      expect(totals.totalDiscount).toBe(36);
      expect(totals.discountedSubtotal).toBe(204);
      expect(totals.shipping).toBe(0);
      expect(totals.tax).toBe(16.32);
      expect(totals.finalPrice).toBe(220.32);

      store.dispatch(decrementQuantity(1));
      expect(selectCartTotals(store.getState()).itemCount).toBe(1);

      store.dispatch(removeFromCart(1));
      expect(selectCartTotals(store.getState()).itemCount).toBe(0);
    });
  });

  describe('authSlice & ordersSlice async thunks + cross-slice persistence', () => {
    it('authenticates user via loginUser thunk, persists session, and clears on logout', async () => {
      const store = setupStore();

      // Rejected login
      await store.dispatch(loginUser({ email: 'user@test.com', password: 'fail' }));
      expect(store.getState().auth.status).toBe('failed');
      expect(store.getState().auth.isAuthenticated).toBe(false);

      // Fulfilled login
      await store.dispatch(
        loginUser({ email: 'user@test.com', password: 'secret', name: 'Test User' })
      );
      expect(store.getState().auth.status).toBe('succeeded');
      expect(store.getState().auth.isAuthenticated).toBe(true);
      expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.AUTH)).user.email).toBe('user@test.com');

      store.dispatch(logoutUser());
      expect(store.getState().auth.isAuthenticated).toBe(false);
      expect(localStorage.getItem(STORAGE_KEYS.AUTH)).toBeNull();
    });

    it('places order via placeOrder thunk, records history, clears cart, and logs analytics', async () => {
      const store = setupStore();
      store.dispatch(addToCart({ product: MOCK_PRODUCTS[0], quantity: 1 }));
      const totals = selectCartTotals(store.getState());

      const action = await store.dispatch(
        placeOrder({
          customer: { name: 'Anadi', email: 'anadi@example.com' },
          shippingAddress: { address: '221B', city: 'Kolkata', postalCode: '700016' },
          payment: { cardNumber: '4532 8890 1234 4242' },
          items: store.getState().cart.items,
          totals,
        })
      );

      expect(placeOrder.fulfilled.match(action)).toBe(true);
      const state = store.getState();
      expect(state.orders.status).toBe('succeeded');
      expect(state.orders.items).toHaveLength(1);
      expect(selectOrderById(action.payload.id)(state)?.totals.finalPrice).toBe(totals.finalPrice);

      // Cart cleared by extraReducers on placeOrder.fulfilled
      expect(state.cart.items).toHaveLength(0);
      expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS))).toHaveLength(1);

      // Custom analytics middleware recorded actions and async lifecycle phases
      expect(state.analytics.totalDispatched).toBeGreaterThan(0);
      expect(state.analytics.asyncPending).toBeGreaterThanOrEqual(1);
      expect(state.analytics.asyncFulfilled).toBeGreaterThanOrEqual(1);
    });
  });
});
