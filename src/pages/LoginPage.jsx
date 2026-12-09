import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, clearAuthError } from '../store/slices/authSlice';
import './LoginPage.css';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { isAuthenticated, status, error } = useSelector((state) => state.auth);

  const [name, setName] = useState('Anadi Sharma');
  const [email, setEmail] = useState('anadi@novacart.dev');
  const [password, setPassword] = useState('redux2026');

  const from = location.state?.from?.pathname || '/';

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(loginUser({ email, password, name }));
  };

  const handleDemoLogin = () => {
    dispatch(
      loginUser({
        name: 'Demo Shopper',
        email: 'demo@novacart.dev',
        password: 'demo-password',
      })
    );
  };

  return (
    <div className="nc-login-wrap">
      <div className="nc-login-card">
        <span className="nc-login-eyebrow">Simulated Auth · Protected Route Gate</span>
        <h1>Sign in to NovaCart</h1>
        <p className="nc-login-sub">
          {from !== '/'
            ? `Authentication is required to access "${from}".`
            : 'Sign in to access protected checkout and order history routes.'}
        </p>

        {error && (
          <div className="nc-auth-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="nc-login-form">
          <label>
            <span>Display Name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              disabled={status === 'loading'}
            />
          </label>

          <label>
            <span>Email Address</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              disabled={status === 'loading'}
            />
          </label>

          <label>
            <span>Password</span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 4 chars (type 'fail' to test rejection)"
              disabled={status === 'loading'}
            />
          </label>

          <button type="submit" className="nc-btn-primary nc-full-btn" disabled={status === 'loading'}>
            {status === 'loading' ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <div className="nc-login-divider">
          <span>or</span>
        </div>

        <button
          type="button"
          className="nc-demo-btn"
          onClick={handleDemoLogin}
          disabled={status === 'loading'}
        >
          Instant Demo Login
        </button>

        <p className="nc-auth-tip">
          Tip: Enter password <code>fail</code> to test <code>auth/loginUser/rejected</code> async error handling.
        </p>
      </div>
    </div>
  );
}
