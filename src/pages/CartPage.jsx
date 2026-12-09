import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  incrementQuantity,
  decrementQuantity,
  removeFromCart,
  clearCart,
  applyPromoCode,
  clearPromoCode,
} from '../store/slices/cartSlice';
import { selectCartItems, selectCartTotals } from '../store/selectors';
import './CartPage.css';

export default function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const items = useSelector(selectCartItems);
  const { promoError } = useSelector((state) => state.cart);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const totals = useSelector(selectCartTotals);

  const [promoInput, setPromoInput] = useState(totals.appliedPromo || '');

  const handleApplyPromo = (e) => {
    e.preventDefault();
    dispatch(applyPromoCode(promoInput));
  };

  if (items.length === 0) {
    return (
      <div className="nc-empty-cart">
        <span className="nc-empty-icon">🛒</span>
        <h2>Your cart is empty</h2>
        <p>Add products from the Fake Store catalog to compute discounts, taxes, and checkout.</p>
        <Link to="/" className="nc-btn-primary nc-link-btn">
          Browse Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="nc-cart-page">
      <div className="nc-page-head">
        <div>
          <h1>Shopping Cart</h1>
          <p>{totals.itemCount} item(s) · Automatically persisted in localStorage</p>
        </div>
        <button
          type="button"
          className="nc-btn-danger-outline"
          onClick={() => dispatch(clearCart())}
        >
          Clear Cart
        </button>
      </div>

      <div className="nc-cart-layout">
        {/* Cart Items */}
        <section className="nc-cart-items" aria-label="Cart items">
          {items.map((item) => (
            <div key={item.id} className="nc-cart-row">
              <Link to={`/products/${item.id}`} className="nc-cart-thumb">
                <img src={item.image} alt={item.title} />
              </Link>

              <div className="nc-cart-details">
                <span className="nc-cart-cat">{item.category}</span>
                <Link to={`/products/${item.id}`} className="nc-cart-title">
                  {item.title}
                </Link>
                <span className="nc-cart-unit">${Number(item.price).toFixed(2)} each</span>
              </div>

              <div className="nc-cart-controls">
                <div className="nc-qty-stepper small">
                  <button
                    type="button"
                    onClick={() => dispatch(decrementQuantity(item.id))}
                    aria-label={`Decrease quantity of ${item.title}`}
                  >
                    −
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => dispatch(incrementQuantity(item.id))}
                    aria-label={`Increase quantity of ${item.title}`}
                  >
                    +
                  </button>
                </div>

                <div className="nc-line-total">
                  ${(Number(item.price) * item.quantity).toFixed(2)}
                </div>

                <button
                  type="button"
                  className="nc-remove-item"
                  onClick={() => dispatch(removeFromCart(item.id))}
                  title="Remove item"
                  aria-label={`Remove ${item.title}`}
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </section>

        {/* Order Summary */}
        <aside className="nc-cart-summary">
          <h2>Order Summary</h2>

          {totals.freeShippingRemaining > 0 ? (
            <div className="nc-shipping-banner">
              Add <strong>${totals.freeShippingRemaining.toFixed(2)}</strong> more for free shipping
              ($150+ threshold).
            </div>
          ) : (
            <div className="nc-shipping-banner free">
              ✓ You unlocked <strong>FREE shipping</strong>!
            </div>
          )}

          {/* Promo Form */}
          <form className="nc-promo-form" onSubmit={handleApplyPromo}>
            <input
              type="text"
              placeholder="Promo code (SAVE10 or REDUX20)"
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value)}
              aria-label="Promo code"
            />
            <button type="submit">Apply</button>
          </form>
          {promoError && <p className="nc-promo-err">{promoError}</p>}
          {totals.appliedPromo && (
            <div className="nc-promo-applied">
              <span>Code <strong>{totals.appliedPromo}</strong> applied</span>
              <button
                type="button"
                onClick={() => {
                  dispatch(clearPromoCode());
                  setPromoInput('');
                }}
              >
                Remove
              </button>
            </div>
          )}

          <div className="nc-summary-lines">
            <div className="nc-line">
              <span>Subtotal</span>
              <span>${totals.subtotal.toFixed(2)}</span>
            </div>

            {totals.promoDiscount > 0 && (
              <div className="nc-line discount">
                <span>Promo ({totals.appliedPromo})</span>
                <span>−${totals.promoDiscount.toFixed(2)}</span>
              </div>
            )}

            {totals.hasVipDiscount && (
              <div className="nc-line discount">
                <span>5% VIP Bundle ($200+)</span>
                <span>−${totals.vipDiscount.toFixed(2)}</span>
              </div>
            )}

            <div className="nc-line">
              <span>Shipping</span>
              <span>{totals.shipping === 0 ? 'FREE' : `$${totals.shipping.toFixed(2)}`}</span>
            </div>

            <div className="nc-line">
              <span>Estimated Tax (8%)</span>
              <span>${totals.tax.toFixed(2)}</span>
            </div>

            <div className="nc-line total">
              <span>Final Total</span>
              <span>${totals.finalPrice.toFixed(2)}</span>
            </div>
          </div>

          <button
            type="button"
            className="nc-btn-primary nc-checkout-cta"
            onClick={() => navigate('/checkout')}
          >
            {isAuthenticated ? 'Proceed to Checkout →' : 'Sign in & Checkout 🔒'}
          </button>
        </aside>
      </div>
    </div>
  );
}
