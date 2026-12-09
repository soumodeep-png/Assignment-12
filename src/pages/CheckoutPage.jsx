import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { placeOrder, clearOrderStatus } from '../store/slices/ordersSlice';
import { selectCartItems, selectCartTotals } from '../store/selectors';
import './CheckoutPage.css';

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const user = useSelector((state) => state.auth.user);
  const items = useSelector(selectCartItems);
  const totals = useSelector(selectCartTotals);
  const { status, error } = useSelector((state) => state.orders);

  const [shipping, setShipping] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    address: '221B Park Street',
    city: 'Kolkata',
    postalCode: '700016',
    country: 'India',
  });

  const [payment, setPayment] = useState({
    cardNumber: '4532 8890 1234 4242',
    expiry: '11/29',
    cvc: '842',
  });

  const [simulateDecline, setSimulateDecline] = useState(false);

  useEffect(() => {
    return () => {
      dispatch(clearOrderStatus());
    };
  }, [dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const actionResult = await dispatch(
      placeOrder({
        customer: { name: shipping.fullName, email: shipping.email },
        shippingAddress: {
          address: shipping.address,
          city: shipping.city,
          postalCode: shipping.postalCode,
          country: shipping.country,
        },
        payment,
        items,
        totals,
        simulateFailure: simulateDecline,
      })
    );

    if (placeOrder.fulfilled.match(actionResult)) {
      navigate(`/orders/${actionResult.payload.id}`, { replace: true });
    }
  };

  if (items.length === 0 && status !== 'loading') {
    return (
      <div className="nc-empty-cart">
        <span className="nc-empty-icon">📦</span>
        <h2>Nothing to check out</h2>
        <p>Your cart is currently empty. Add some products before checking out.</p>
        <Link to="/" className="nc-btn-primary nc-link-btn">
          Return to Store
        </Link>
      </div>
    );
  }

  return (
    <div className="nc-checkout-page">
      <div className="nc-page-head">
        <div>
          <h1>Secure Checkout</h1>
          <p>Protected route · Async order processing via Redux createAsyncThunk</p>
        </div>
        <Link to="/cart" className="nc-back-link">
          ← Edit Cart
        </Link>
      </div>

      {error && (
        <div className="nc-auth-error" role="alert">
          <strong>Payment Error:</strong> {error}
        </div>
      )}

      <div className="nc-checkout-grid">
        <form className="nc-checkout-form" onSubmit={handleSubmit}>
          <section className="nc-form-section">
            <h2>1. Shipping Details</h2>
            <div className="nc-field-grid">
              <label>
                <span>Full Name</span>
                <input
                  type="text"
                  required
                  value={shipping.fullName}
                  onChange={(e) => setShipping({ ...shipping, fullName: e.target.value })}
                />
              </label>

              <label>
                <span>Email Receipt To</span>
                <input
                  type="email"
                  required
                  value={shipping.email}
                  onChange={(e) => setShipping({ ...shipping, email: e.target.value })}
                />
              </label>

              <label className="nc-span-2">
                <span>Street Address</span>
                <input
                  type="text"
                  required
                  value={shipping.address}
                  onChange={(e) => setShipping({ ...shipping, address: e.target.value })}
                />
              </label>

              <label>
                <span>City</span>
                <input
                  type="text"
                  required
                  value={shipping.city}
                  onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                />
              </label>

              <label>
                <span>Postal Code</span>
                <input
                  type="text"
                  required
                  value={shipping.postalCode}
                  onChange={(e) => setShipping({ ...shipping, postalCode: e.target.value })}
                />
              </label>
            </div>
          </section>

          <section className="nc-form-section">
            <h2>2. Payment Method (Simulated)</h2>
            <div className="nc-field-grid">
              <label className="nc-span-2">
                <span>Card Number</span>
                <input
                  type="text"
                  required
                  value={payment.cardNumber}
                  onChange={(e) => setPayment({ ...payment, cardNumber: e.target.value })}
                />
              </label>

              <label>
                <span>Expiry (MM/YY)</span>
                <input
                  type="text"
                  required
                  value={payment.expiry}
                  onChange={(e) => setPayment({ ...payment, expiry: e.target.value })}
                />
              </label>

              <label>
                <span>CVC</span>
                <input
                  type="text"
                  required
                  value={payment.cvc}
                  onChange={(e) => setPayment({ ...payment, cvc: e.target.value })}
                />
              </label>
            </div>

            <label className="nc-sim-check">
              <input
                type="checkbox"
                checked={simulateDecline}
                onChange={(e) => setSimulateDecline(e.target.checked)}
              />
              <span>Simulate payment rejection (tests rejected thunk state)</span>
            </label>
          </section>

          <button
            type="submit"
            className="nc-btn-primary nc-place-order-btn"
            disabled={status === 'loading'}
          >
            {status === 'loading'
              ? 'Processing Payment & Order...'
              : `Place Order · $${totals.finalPrice.toFixed(2)}`}
          </button>
        </form>

        {/* Summary */}
        <aside className="nc-cart-summary">
          <h2>Order Breakdown ({totals.itemCount})</h2>
          <div className="nc-checkout-items">
            {items.map((item) => (
              <div key={item.id} className="nc-mini-item">
                <img src={item.image} alt={item.title} />
                <div>
                  <p>{item.title}</p>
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
              <span>${totals.subtotal.toFixed(2)}</span>
            </div>
            {totals.totalDiscount > 0 && (
              <div className="nc-line discount">
                <span>Discounts</span>
                <span>−${totals.totalDiscount.toFixed(2)}</span>
              </div>
            )}
            <div className="nc-line">
              <span>Shipping</span>
              <span>{totals.shipping === 0 ? 'FREE' : `$${totals.shipping.toFixed(2)}`}</span>
            </div>
            <div className="nc-line">
              <span>Tax (8%)</span>
              <span>${totals.tax.toFixed(2)}</span>
            </div>
            <div className="nc-line total">
              <span>Final Total</span>
              <span>${totals.finalPrice.toFixed(2)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
