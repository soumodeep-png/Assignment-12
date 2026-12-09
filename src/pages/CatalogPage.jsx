import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchProducts,
  fetchCategories,
  setSearchQuery,
  setMinRating,
  setMaxPrice,
  resetProductFilters,
  selectTotalProducts,
} from '../store/slices/productsSlice';
import { setSelectedCategory, setSortBy } from '../store/slices/preferencesSlice';
import { selectFilteredProducts } from '../store/selectors';
import ProductCard from '../components/ProductCard';
import './CatalogPage.css';

export default function CatalogPage() {
  const dispatch = useDispatch();
  const { status, error, categories, searchQuery, minRating, maxPrice } = useSelector(
    (state) => state.products
  );
  const { selectedCategory, sortBy } = useSelector((state) => state.preferences);
  const filteredProducts = useSelector(selectFilteredProducts);
  const totalEntities = useSelector(selectTotalProducts);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchProducts());
      dispatch(fetchCategories());
    }
  }, [dispatch, status]);

  const handleReset = () => {
    dispatch(resetProductFilters());
  };

  const categoryList = ['all', ...categories];

  return (
    <div className="nc-catalog">
      {/* Store Header Banner */}
      <section className="nc-hero">
        <div>
          <span className="nc-hero-eyebrow">Fake Store REST API · Normalized EntityAdapter</span>
          <h1>Curated Essentials, Powered by Redux Toolkit</h1>
          <p>
            Browse real catalog items, filter with memoized selectors, persist your cart & preferences,
            and inspect every async thunk in real time.
          </p>
        </div>

        <div className="nc-api-controls">
          <div className={`nc-status-pill ${status}`}>
            API State: <strong>{status.toUpperCase()}</strong>
            {status === 'succeeded' && ` (${totalEntities} entities)`}
          </div>
          <div className="nc-api-btns">
            <button
              type="button"
              className="nc-btn-secondary"
              onClick={() => dispatch(fetchProducts())}
              disabled={status === 'loading'}
            >
              ↻ Refresh API
            </button>
            <button
              type="button"
              className="nc-btn-danger-outline"
              onClick={() => dispatch(fetchProducts({ simulateError: true }))}
              disabled={status === 'loading'}
              title="Test rejected async thunk & error UI"
            >
              Simulate Error
            </button>
          </div>
        </div>
      </section>

      {/* Category Pills */}
      <div className="nc-category-strip" role="tablist" aria-label="Product categories">
        {categoryList.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={selectedCategory === cat}
            className={`nc-cat-pill ${selectedCategory === cat ? 'active' : ''}`}
            onClick={() => dispatch(setSelectedCategory(cat))}
          >
            {cat === 'all' ? 'All Categories' : cat}
          </button>
        ))}
      </div>

      {/* Filter & Sort Toolbar */}
      <section className="nc-toolbar" aria-label="Search and filter products">
        <div className="nc-search-box">
          <span className="nc-search-ico">🔍</span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => dispatch(setSearchQuery(e.target.value))}
            placeholder="Search products by keyword, category, or description..."
            aria-label="Search products"
          />
          {searchQuery && (
            <button
              type="button"
              className="nc-clear-search"
              onClick={() => dispatch(setSearchQuery(''))}
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>

        <div className="nc-filter-controls">
          <label className="nc-control-field">
            <span>Sort</span>
            <select
              value={sortBy}
              onChange={(e) => dispatch(setSortBy(e.target.value))}
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating-desc">Top Rated</option>
              <option value="title-asc">Name: A to Z</option>
            </select>
          </label>

          <label className="nc-control-field">
            <span>Min Rating</span>
            <select
              value={minRating}
              onChange={(e) => dispatch(setMinRating(e.target.value))}
            >
              <option value={0}>Any rating</option>
              <option value={3}>3.0+ ★</option>
              <option value={4}>4.0+ ★</option>
              <option value={4.5}>4.5+ ★</option>
            </select>
          </label>

          <label className="nc-control-field nc-price-range">
            <span>Max Price: ${maxPrice}</span>
            <input
              type="range"
              min="20"
              max="1000"
              step="10"
              value={maxPrice}
              onChange={(e) => dispatch(setMaxPrice(e.target.value))}
            />
          </label>

          <button type="button" className="nc-reset-btn" onClick={handleReset}>
            Reset
          </button>
        </div>
      </section>

      {/* Loading State */}
      {status === 'loading' && (
        <div className="nc-skeleton-grid" aria-busy="true" aria-label="Loading products">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="nc-skeleton-card">
              <div className="nc-skel-img" />
              <div className="nc-skel-line short" />
              <div className="nc-skel-line" />
              <div className="nc-skel-line medium" />
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {status === 'failed' && (
        <div className="nc-state-box error" role="alert">
          <span className="nc-state-icon">⚠️</span>
          <h3>Failed to Load Products</h3>
          <p>{error}</p>
          <button
            type="button"
            className="nc-btn-primary"
            onClick={() => {
              dispatch(fetchProducts());
              dispatch(fetchCategories());
            }}
          >
            Retry Request
          </button>
        </div>
      )}

      {/* Empty Results State */}
      {status === 'succeeded' && filteredProducts.length === 0 && (
        <div className="nc-state-box">
          <span className="nc-state-icon">🔎</span>
          <h3>No matching products found</h3>
          <p>
            Try widening your price limit, lowering the rating threshold, or clearing your search
            keyword.
          </p>
          <button type="button" className="nc-btn-primary" onClick={handleReset}>
            Reset All Filters
          </button>
        </div>
      )}

      {/* Product Grid */}
      {status === 'succeeded' && filteredProducts.length > 0 && (
        <>
          <div className="nc-results-meta">
            Showing <strong>{filteredProducts.length}</strong> of {totalEntities} products
            {selectedCategory !== 'all' && ` in "${selectedCategory}"`}
          </div>
          <div className="nc-product-grid">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
