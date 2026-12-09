import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { selectCartItemCount, selectCartTotals } from '../store/selectors';
import { logoutUser } from '../store/slices/authSlice';
import { toggleDarkMode } from '../store/slices/preferencesSlice';
import './Navbar.css';

export default function Navbar({ onToggleInspector }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const itemCount = useSelector(selectCartItemCount);
  const { finalPrice } = useSelector(selectCartTotals);
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { darkMode } = useSelector((state) => state.preferences);
  const totalDispatched = useSelector((state) => state.analytics.totalDispatched);

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate('/');
  };

  return (
    <header className="nc-header">
      <div className="nc-header-inner">
        <Link to="/" className="nc-brand">
          <span className="nc-brand-mark">NC</span>
          <div>
            <span className="nc-brand-name">NovaCart</span>
            <span className="nc-brand-sub">Redux Toolkit Store</span>
          </div>
        </Link>

        <nav className="nc-nav" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => `nc-nav-link ${isActive ? 'active' : ''}`}>
            Catalog
          </NavLink>
          <NavLink to="/orders" className={({ isActive }) => `nc-nav-link ${isActive ? 'active' : ''}`}>
            Orders {!isAuthenticated && <span className="nc-lock" title="Protected route">🔒</span>}
          </NavLink>
          <NavLink to="/cart" className={({ isActive }) => `nc-nav-link nc-cart-link ${isActive ? 'active' : ''}`}>
            <span>Cart</span>
            <span className="nc-cart-badge">{itemCount}</span>
            {itemCount > 0 && <span className="nc-cart-price">${finalPrice.toFixed(2)}</span>}
          </NavLink>
        </nav>

        <div className="nc-header-actions">
          <button
            type="button"
            className="nc-inspector-btn"
            onClick={onToggleInspector}
            title="Inspect Redux Toolkit actions & state"
          >
            <span className="nc-dot-pulse" />
            <span>Redux Log</span>
            <span className="nc-log-count">{totalDispatched}</span>
          </button>

          <button
            type="button"
            className="nc-icon-btn"
            onClick={() => dispatch(toggleDarkMode())}
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label="Toggle color theme"
          >
            {darkMode ? '☀️' : '🌙'}
          </button>

          {isAuthenticated ? (
            <div className="nc-user-pill">
              <span className="nc-avatar">{user?.name?.charAt(0)?.toUpperCase() || 'U'}</span>
              <span className="nc-username">{user?.name}</span>
              <button type="button" className="nc-logout-btn" onClick={handleLogout}>
                Sign out
              </button>
            </div>
          ) : (
            <Link to="/login" className="nc-login-btn">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
