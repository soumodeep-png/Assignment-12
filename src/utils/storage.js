export const STORAGE_KEYS = {
  CART: 'novacart_rtk_cart',
  AUTH: 'novacart_rtk_auth',
  ORDERS: 'novacart_rtk_orders',
  PREFERENCES: 'novacart_rtk_preferences',
};

export function loadFromStorage(key, fallback) {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return fallback;
  }
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveToStorage(key, value) {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return;
  }
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Failed to persist ${key}:`, err);
  }
}

export function removeFromStorage(key) {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return;
  }
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}
