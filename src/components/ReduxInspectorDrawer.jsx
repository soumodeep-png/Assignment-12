import { useDispatch, useSelector } from 'react-redux';
import { selectTotalProducts } from '../store/slices/productsSlice';
import { selectCartTotals, selectFilteredProducts } from '../store/selectors';
import { clearActionLogs } from '../store/slices/analyticsSlice';
import './ReduxInspectorDrawer.css';

export default function ReduxInspectorDrawer({ open, onClose }) {
  const dispatch = useDispatch();
  const analytics = useSelector((state) => state.analytics);
  const productsStatus = useSelector((state) => state.products.status);
  const totalEntities = useSelector(selectTotalProducts);
  const filteredCount = useSelector(selectFilteredProducts).length;
  const cartTotals = useSelector(selectCartTotals);
  const auth = useSelector((state) => state.auth);
  const preferences = useSelector((state) => state.preferences);
  const ordersCount = useSelector((state) => state.orders.items.length);

  if (!open) return null;

  return (
    <div className="nc-drawer-backdrop" onClick={onClose}>
      <aside
        className="nc-drawer"
        onClick={(e) => e.stopPropagation()}
        aria-label="Redux Toolkit Inspector"
      >
        <div className="nc-drawer-head">
          <div>
            <h3>Redux Toolkit Inspector</h3>
            <p>Live custom middleware & async thunk monitor</p>
          </div>
          <button type="button" className="nc-drawer-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="nc-drawer-stats">
          <div className="nc-stat-chip">
            <span>Entities</span>
            <strong>
              {filteredCount} / {totalEntities} ({productsStatus})
            </strong>
          </div>
          <div className="nc-stat-chip">
            <span>Cart Totals</span>
            <strong>
              {cartTotals.itemCount} items · ${cartTotals.finalPrice.toFixed(2)}
            </strong>
          </div>
          <div className="nc-stat-chip">
            <span>Session</span>
            <strong>{auth.isAuthenticated ? auth.user?.email : 'Guest'}</strong>
          </div>
          <div className="nc-stat-chip">
            <span>Orders / Prefs</span>
            <strong>
              {ordersCount} orders · {preferences.selectedCategory}
            </strong>
          </div>
        </div>

        <div className="nc-async-summary">
          <span className="badge sync">Total: {analytics.totalDispatched}</span>
          <span className="badge pending">Pending: {analytics.asyncPending}</span>
          <span className="badge fulfilled">Fulfilled: {analytics.asyncFulfilled}</span>
          <span className="badge rejected">Rejected: {analytics.asyncRejected}</span>
          <button
            type="button"
            className="nc-clear-logs-btn"
            onClick={() => dispatch(clearActionLogs())}
          >
            Clear
          </button>
        </div>

        <div className="nc-log-list">
          {analytics.logs.length === 0 ? (
            <p className="nc-log-empty">Interact with the store to inspect dispatched actions.</p>
          ) : (
            analytics.logs.map((log) => (
              <div key={log.id} className="nc-log-item">
                <div className="nc-log-top">
                  <span className={`badge ${log.phase}`}>{log.phase}</span>
                  <code className="nc-log-type">{log.type}</code>
                  {log.durationMs !== null && (
                    <span className="nc-log-dur">{log.durationMs}ms</span>
                  )}
                </div>
                <div className="nc-log-meta">
                  <span>{log.summary}</span>
                  <span>{log.timestamp}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
