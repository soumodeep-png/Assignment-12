import { configureStore, combineReducers } from '@reduxjs/toolkit';
import productsReducer from './slices/productsSlice';
import cartReducer from './slices/cartSlice';
import authReducer from './slices/authSlice';
import ordersReducer from './slices/ordersSlice';
import preferencesReducer from './slices/preferencesSlice';
import analyticsReducer from './slices/analyticsSlice';
import { analyticsLoggerMiddleware } from './middleware/analyticsLoggerMiddleware';
import { persistenceMiddleware } from './middleware/persistenceMiddleware';

const rootReducer = combineReducers({
  products: productsReducer,
  cart: cartReducer,
  auth: authReducer,
  orders: ordersReducer,
  preferences: preferencesReducer,
  analytics: analyticsReducer,
});

export function setupStore(preloadedState) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(analyticsLoggerMiddleware, persistenceMiddleware),
  });
}

export const store = setupStore();
