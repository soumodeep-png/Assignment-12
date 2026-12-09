import { createSelector } from '@reduxjs/toolkit';
import { selectAllProducts } from '../slices/productsSlice';
import { PROMO_CODES } from '../slices/cartSlice';

const TAX_RATE = 0.08;
const FREE_SHIPPING_THRESHOLD = 150;
const SHIPPING_FEE = 12;
const VIP_THRESHOLD = 200;
const VIP_DISCOUNT_RATE = 0.05;

// Products selectors
export const selectSearchQuery = (state) => state.products.searchQuery;
export const selectMinRating = (state) => state.products.minRating;
export const selectMaxPrice = (state) => state.products.maxPrice;
export const selectSelectedCategory = (state) => state.preferences.selectedCategory;
export const selectSortBy = (state) => state.preferences.sortBy;

export const selectFilteredProducts = createSelector(
  [
    selectAllProducts,
    selectSelectedCategory,
    selectSearchQuery,
    selectMinRating,
    selectMaxPrice,
    selectSortBy,
  ],
  (products, category, searchQuery, minRating, maxPrice, sortBy) => {
    const query = (searchQuery || '').trim().toLowerCase();

    const filtered = products.filter((product) => {
      if (category && category !== 'all' && product.category !== category) {
        return false;
      }
      if (Number(product.price) > maxPrice) {
        return false;
      }
      if ((product.rating?.rate || 0) < minRating) {
        return false;
      }
      if (query) {
        const titleMatch = product.title?.toLowerCase().includes(query);
        const descMatch = product.description?.toLowerCase().includes(query);
        const catMatch = product.category?.toLowerCase().includes(query);
        if (!titleMatch && !descMatch && !catMatch) {
          return false;
        }
      }
      return true;
    });

    const sorted = [...filtered];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'rating-desc':
        sorted.sort((a, b) => (b.rating?.rate || 0) - (a.rating?.rate || 0));
        break;
      case 'title-asc':
        sorted.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'featured':
      default:
        sorted.sort((a, b) => a.id - b.id);
        break;
    }

    return sorted;
  }
);

// Cart selectors
export const selectCartItems = (state) => state.cart.items;
export const selectPromoCode = (state) => state.cart.promoCode;

export const selectCartItemCount = createSelector([selectCartItems], (items) =>
  items.reduce((sum, item) => sum + item.quantity, 0)
);

export const selectCartTotals = createSelector(
  [selectCartItems, selectPromoCode],
  (items, promoCode) => {
    const subtotal = items.reduce(
      (sum, item) => sum + Number(item.price) * Number(item.quantity),
      0
    );

    const promoObj = promoCode ? PROMO_CODES[promoCode] : null;
    const promoDiscount = promoObj ? subtotal * promoObj.rate : 0;

    // Automatic 5% VIP bundle discount when subtotal >= $200
    const vipDiscount = subtotal >= VIP_THRESHOLD ? subtotal * VIP_DISCOUNT_RATE : 0;

    const totalDiscount = Math.min(subtotal, promoDiscount + vipDiscount);
    const discountedSubtotal = Math.max(0, subtotal - totalDiscount);

    const shipping =
      items.length === 0 || discountedSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;

    const tax = discountedSubtotal * TAX_RATE;
    const finalPrice = discountedSubtotal + tax + shipping;
    const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - discountedSubtotal);

    return {
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: Number(subtotal.toFixed(2)),
      promoDiscount: Number(promoDiscount.toFixed(2)),
      vipDiscount: Number(vipDiscount.toFixed(2)),
      totalDiscount: Number(totalDiscount.toFixed(2)),
      discountedSubtotal: Number(discountedSubtotal.toFixed(2)),
      tax: Number(tax.toFixed(2)),
      shipping: Number(shipping.toFixed(2)),
      finalPrice: Number(finalPrice.toFixed(2)),
      freeShippingRemaining: Number(freeShippingRemaining.toFixed(2)),
      hasVipDiscount: vipDiscount > 0,
      appliedPromo: promoObj ? promoObj.code : '',
    };
  }
);

// Order selectors
export const selectAllOrders = (state) => state.orders.items;
export const selectOrderById = (orderId) =>
  createSelector([selectAllOrders], (orders) =>
    orders.find((order) => order.id === orderId) || null
  );
