import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchProductById,
  selectAllProducts,
  selectProductById,
} from '../store/slices/productsSlice';
import { addToCart } from '../store/slices/cartSlice';
import ProductCard from '../components/ProductCard';
import './ProductDetailPage.css';

export default function ProductDetailPage() {
  const { id } = useParams();
  const numericId = Number(id);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const product = useSelector((state) => selectProductById(state, numericId));
  const allProducts = useSelector(selectAllProducts);
  const { detailStatus, detailError } = useSelector((state) => state.products);
  const cartItem = useSelector((state) =>
    state.cart.items.find((item) => item.id === numericId)
  );

  const [qty, setQty] = useState(1);
  const [addedBanner, setAddedBanner] = useState(false);

  useEffect(() => {
    if (!product && id) {
      dispatch(fetchProductById(id));
    }
  }, [dispatch, id, product]);

  const handleAddToCart = () => {
    if (!product) return;
    dispatch(addToCart({ product, quantity: qty }));
    setAddedBanner(true);
    setTimeout(() => setAddedBanner(false), 2200);
  };

  const handleBuyNow = () => {
    if (!product) return;
    dispatch(addToCart({ product, quantity: qty }));
    navigate('/cart');
  };

  if (!product && detailStatus === 'loading') {
    return (
      <div className="nc-detail-state">
        <div className="nc-spinner" />
        <p>Loading product details...</p>
      </div>
    );
  }

  if (!product && detailStatus === 'failed') {
    return (
      <div className="nc-detail-state error">
        <h2>Unable to load product</h2>
        <p>{detailError || 'Product could not be retrieved.'}</p>
        <div className="nc-detail-state-actions">
          <button type="button" className="nc-btn-primary" onClick={() => dispatch(fetchProductById(id))}>
            Retry
          </button>
          <Link to="/" className="nc-btn-secondary-link">
            Back to Catalog
          </Link>
        </div>
      </div>
    );
  }

  if (!product) {
    return null;
  }

  const related = allProducts
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  return (
    <div className="nc-detail-page">
      <Link to="/" className="nc-back-link">
        ← Back to Catalog
      </Link>

      <div className="nc-detail-card">
        <div className="nc-detail-image-stage">
          <img src={product.image} alt={product.title} />
        </div>

        <div className="nc-detail-info">
          <span className="nc-detail-cat">{product.category}</span>
          <h1>{product.title}</h1>

          <div className="nc-detail-rating">
            <span className="nc-stars">★ {product.rating?.rate?.toFixed(1) || '4.0'}</span>
            <span>{product.rating?.count || 0} verified ratings</span>
            <span className="nc-stock-tag">In Stock · Ships in 24h</span>
          </div>

          <div className="nc-detail-price">${Number(product.price).toFixed(2)}</div>

          <p className="nc-detail-desc">{product.description}</p>

          <div className="nc-detail-purchase">
            <div className="nc-qty-stepper">
              <button
                type="button"
                onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span>{qty}</span>
              <button
                type="button"
                onClick={() => setQty((prev) => prev + 1)}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            <button type="button" className="nc-btn-primary" onClick={handleAddToCart}>
              Add to Cart
            </button>
            <button type="button" className="nc-btn-outline" onClick={handleBuyNow}>
              Buy Now
            </button>
          </div>

          {addedBanner && (
            <div className="nc-added-toast" role="status">
              ✓ Added {qty} item(s) to your cart.
            </div>
          )}

          {cartItem && (
            <p className="nc-in-cart-note">
              Currently in cart: <strong>{cartItem.quantity}</strong> ·{' '}
              <Link to="/cart">View Cart →</Link>
            </p>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="nc-related-section">
          <h2>More in {product.category}</h2>
          <div className="nc-related-grid">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
