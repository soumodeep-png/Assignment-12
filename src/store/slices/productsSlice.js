import { createSlice, createAsyncThunk, createEntityAdapter } from '@reduxjs/toolkit';

const BASE_URL = 'https://fakestoreapi.com';

export const productsAdapter = createEntityAdapter({
  selectId: (product) => product.id,
});

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (options = {}, { rejectWithValue }) => {
    const { simulateError = false } = options || {};
    if (simulateError) {
      await new Promise((res) => setTimeout(res, 450));
      return rejectWithValue('Simulated Fake Store API failure (503 Service Unavailable). Click Retry to recover.');
    }

    try {
      const response = await fetch(`${BASE_URL}/products`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to fetch products`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error.message || 'Network error while fetching products');
    }
  }
);

export const fetchProductById = createAsyncThunk(
  'products/fetchProductById',
  async (productId, { rejectWithValue }) => {
    try {
      const response = await fetch(`${BASE_URL}/products/${productId}`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Product #${productId} not found`);
      }
      const data = await response.json();
      if (!data || !data.id) {
        throw new Error(`Product #${productId} does not exist`);
      }
      return data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to load product details');
    }
  }
);

export const fetchCategories = createAsyncThunk(
  'products/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(`${BASE_URL}/products/categories`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to fetch categories`);
      }
      return await response.json();
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to load categories');
    }
  }
);

const initialState = productsAdapter.getInitialState({
  categories: [],
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
  detailStatus: 'idle',
  detailError: null,
  searchQuery: '',
  minRating: 0,
  maxPrice: 1000,
});

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setSearchQuery(state, action) {
      state.searchQuery = action.payload;
    },
    setMinRating(state, action) {
      state.minRating = Number(action.payload) || 0;
    },
    setMaxPrice(state, action) {
      state.maxPrice = Number(action.payload) || 1000;
    },
    resetProductFilters(state) {
      state.searchQuery = '';
      state.minRating = 0;
      state.maxPrice = 1000;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchProducts lifecycle
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        productsAdapter.setAll(state, action.payload);
        const derivedCats = Array.from(
          new Set(action.payload.map((p) => p.category).filter(Boolean))
        );
        if (derivedCats.length > 0 && state.categories.length === 0) {
          state.categories = derivedCats;
        }
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error.message || 'Unable to load products';
      })
      // fetchProductById lifecycle
      .addCase(fetchProductById.pending, (state) => {
        state.detailStatus = 'loading';
        state.detailError = null;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.detailStatus = 'succeeded';
        productsAdapter.upsertOne(state, action.payload);
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.detailStatus = 'failed';
        state.detailError = action.payload || action.error.message || 'Unable to load product';
      })
      // fetchCategories lifecycle
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload;
      });
  },
});

export const {
  setSearchQuery,
  setMinRating,
  setMaxPrice,
  resetProductFilters,
} = productsSlice.actions;

export const {
  selectAll: selectAllProducts,
  selectById: selectProductById,
  selectIds: selectProductIds,
  selectTotal: selectTotalProducts,
} = productsAdapter.getSelectors((state) => state.products);

export default productsSlice.reducer;
