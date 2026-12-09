import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectAllOrders } from '../store/selectors';
import './Orders.css';

export default function OrderHistoryPage() {
  const orders = useSelector(selectAllOrders);
  const user = useSelector((state) => state.auth.user);

  return (
    <div className="nc-orders-page">
      <div className="nc-page-head">
        <div>
          <h1>Order History</h1>
          <p>
            Protected view for <strong>{user?.email}</strong> · {orders.length} order(s) saved
          </p>
        </div>
        <Link to="/" className="nc-btn-primary nc-link-btn">
          Shop Catalog
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="nc-empty-cart">
          <span className="nc-empty-icon">🧾</span>
          <h2>No orders placed yet</h2>
          <p>Complete a checkout flow to see your order receipts and persisted order history here.</p>
          <Link to="/" className="nc-btn-primary nc-link-btn">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="nc-orders-list">
          {orders.map((order) => (
            <article key={order.id} className="nc-order-card">
              <div className="nc-order-card-head">
                <div>
                  <span className="nc-order-id">{order.id}</span>
                  <span className="nc-order-date">
                    {new Date(order.createdAt).toLocaleString()}
                  </span>
                </div>
                <div className="nc-order-head-right">
                  <span className="nc-order-status">{order.status}</span>
                  <strong className="nc-order-total">
                    ${order.totals.finalPrice.toFixed(2)}
                  </strong>
                </div>
              </div>

              <div className="nc-order-thumbs">
                {order.items.map((item) => (
                  <div key={item.id} className="nc-order-thumb-chip">
                    <img src={item.image} alt={item.title} />
                    <span>×{item.quantity}</span>
                  </div>
                ))}
              </div>

              <div className="nc-order-card-foot">
                <span>
                  {order.totals.itemCount} item(s) · Subtotal ${order.totals.subtotal.toFixed(2)} ·
                  Tax ${order.totals.tax.toFixed(2)}
                </span>
                <Link to={`/orders/${order.id}`} className="nc-receipt-link">
                  View Receipt →
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
