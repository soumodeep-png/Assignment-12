import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import ReduxInspectorDrawer from './components/ReduxInspectorDrawer';
import CatalogPage from './pages/CatalogPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import LoginPage from './pages/LoginPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import OrderHistoryPage from './pages/OrderHistoryPage';
import './App.css';

export default function App() {
  const darkMode = useSelector((state) => state.preferences.darkMode);
  const [inspectorOpen, setInspectorOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  return (
    <BrowserRouter>
      <div className={`nc-app ${darkMode ? 'dark' : ''}`}>
        <Navbar onToggleInspector={() => setInspectorOpen((prev) => !prev)} />

        <main className="nc-main">
          <Routes>
            <Route path="/" element={<CatalogPage />} />
            <Route path="/products/:id" element={<ProductDetailPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/login" element={<LoginPage />} />

            <Route
              path="/checkout"
              element={
                <ProtectedRoute>
                  <CheckoutPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/orders"
              element={
                <ProtectedRoute>
                  <OrderHistoryPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/orders/:orderId"
              element={
                <ProtectedRoute>
                  <OrderConfirmationPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <ReduxInspectorDrawer
          open={inspectorOpen}
          onClose={() => setInspectorOpen(false)}
        />

        <footer className="nc-footer">
          <p>
            <strong>Assignment 12 · NovaCart</strong> — Redux Toolkit E-Commerce (EntityAdapter,
            Async Thunks, Memoized Selectors, Custom Middleware & Protected Routes)
          </p>
        </footer>
      </div>
    </BrowserRouter>
  );
}
