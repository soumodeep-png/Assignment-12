import { saveToStorage, removeFromStorage, STORAGE_KEYS } from '../../utils/storage';

export const persistenceMiddleware = (store) => (next) => (action) => {
  const result = next(action);

  if (!action || typeof action.type !== 'string') {
    return result;
  }

  const state = store.getState();

  // Persist cart on cart updates or order fulfillment
  if (action.type.startsWith('cart/') || action.type === 'orders/placeOrder/fulfilled') {
    saveToStorage(STORAGE_KEYS.CART, {
      items: state.cart.items,
      promoCode: state.cart.promoCode,
    });
  }

  // Persist auth session
  if (action.type === 'auth/loginUser/fulfilled') {
    saveToStorage(STORAGE_KEYS.AUTH, {
      user: state.auth.user,
      token: state.auth.token,
    });
  } else if (action.type === 'auth/logoutUser') {
    removeFromStorage(STORAGE_KEYS.AUTH);
  }

  // Persist order history
  if (action.type === 'orders/placeOrder/fulfilled') {
    saveToStorage(STORAGE_KEYS.ORDERS, state.orders.items);
  }

  // Persist preferences
  if (
    action.type.startsWith('preferences/') ||
    action.type === 'products/resetProductFilters'
  ) {
    saveToStorage(STORAGE_KEYS.PREFERENCES, {
      darkMode: state.preferences.darkMode,
      selectedCategory: state.preferences.selectedCategory,
      sortBy: state.preferences.sortBy,
    });
  }

  return result;
};
