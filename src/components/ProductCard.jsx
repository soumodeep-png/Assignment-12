import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../store/slices/cartSlice';
import './ProductCard.css';

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const cartItem = useSelector((state) =>
    state.cart.items.find((item) => item.id === product.id)
  );

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(addToCart({ product, quantity: 1 }));
  };

  return (
    <article className="nc-product-card">
      <Link to={`/products/${product.id}`} className="nc-product-link">
        <div className="nc-product-img-wrap">
          <img src={product.image} alt={product.title} loading="lazy" />
          <span className="nc-cat-badge">{product.category}</span>
        </div>

        <div className="nc-product-body">
          <div className="nc-rating-row">
            <span className="nc-stars">★ {product.rating?.rate?.toFixed(1) || '4.0'}</span>
            <span className="nc-reviews">({product.rating?.count || 0} reviews)</span>
          </div>

          <h3 className="nc-product-title" title={product.title}>
            {product.title}
          </h3>
        </div>
      </Link>

      <div className="nc-product-footer">
        <span className="nc-product-price">${Number(product.price).toFixed(2)}</span>
        <button
          type="button"
          className={`nc-add-btn ${cartItem ? 'in-cart' : ''}`}
          onClick={handleAdd}
        >
          {cartItem ? `In Cart (${cartItem.quantity}) +` : 'Add to Cart'}
        </button>
      </div>
    </article>
  );
}
