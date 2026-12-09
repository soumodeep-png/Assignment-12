import { Link, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectOrderById } from '../store/selectors';
import './Orders.css';

export default function OrderConfirmationPage() {
  const { orderId } = useParams();
  const order = useSelector(selectOrderById(orderId));

  if (!order) {
    return (
      <div className="nc-empty-cart">
        <span className="nc-empty-icon">🔍</span>
        <h2>Order not found</h2>
        <p>We could not find order "{orderId}" in your persisted history.</p>
        <Link to="/orders" className="nc-btn-primary nc-link-btn">
          View Order History
        </Link>
      </div>
    );
  }

  return (
    <div className="nc-confirm-wrap">
      <div className="nc-confirm-banner">
        <span className="nc-check-circle">✓</span>
        <div>
          <span className="nc-confirm-eyebrow">Order Confirmed</span>
          <h1>Thank you, {order.customer?.name}!</h1>
          <p>
            Order <strong>{order.id}</strong> placed on{' '}
            {new Date(order.createdAt).toLocaleString()}.
          </p>
        </div>
      </div>

      <div className="nc-receipt-card">
        <div className="nc-receipt-meta">
          <div>
            <span>Shipping To</span>
            <strong>{order.customer?.name}</strong>
            <p>
              {order.shippingAddress?.address}, {order.shippingAddress?.city}{' '}
              {order.shippingAddress?.postalCode}
            </p>
          </div>
          <div>
            <span>Payment</span>
            <strong>
              {order.paymentSummary?.method} •••• {order.paymentSummary?.last4}
            </strong>
            <p>{order.customer?.email}</p>
          </div>
          <div>
            <span>Status</span>
            <span className="nc-order-status">{order.status}</span>
          </div>
        </div>

        <div className="nc-receipt-items">
          {order.items.map((item) => (
            <div key={item.id} className="nc-receipt-row">
              <img src={item.image} alt={item.title} />
              <div className="nc-receipt-info">
                <strong>{item.title}</strong>
                <span>
                  Qty {item.quantity} × ${Number(item.price).toFixed(2)}
                </span>
              </div>
              <strong>${(item.quantity * Number(item.price)).toFixed(2)}</strong>
            </div>
          ))}
        </div>

        <div className="nc-summary-lines">
          <div className="nc-line">
            <span>Subtotal</span>
            <span>${order.totals.subtotal.toFixed(2)}</span>
          </div>
          {order.totals.totalDiscount > 0 && (
            <div className="nc-line discount">
              <span>Discounts</span>
              <span>−${order.totals.totalDiscount.toFixed(2)}</span>
            </div>
          )}
          <div className="nc-line">
            <span>Shipping</span>
            <span>
              {order.totals.shipping === 0 ? 'FREE' : `$${order.totals.shipping.toFixed(2)}`}
            </span>
          </div>
          <div className="nc-line">
            <span>Tax (8%)</span>
            <span>${order.totals.tax.toFixed(2)}</span>
          </div>
          <div className="nc-line total">
            <span>Total Paid</span>
            <span>${order.totals.finalPrice.toFixed(2)}</span>
          </div>
        </div>

        <div className="nc-confirm-actions">
          <Link to="/orders" className="nc-btn-secondary-link">
            View All Orders
          </Link>
          <Link to="/" className="nc-btn-primary nc-link-btn">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
