import { createSlice } from '@reduxjs/toolkit';
import { loadFromStorage, STORAGE_KEYS } from '../../utils/storage';
import { resetProductFilters } from './productsSlice';

const persistedPrefs = loadFromStorage(STORAGE_KEYS.PREFERENCES, {});

const initialState = {
  darkMode: Boolean(persistedPrefs?.darkMode),
  selectedCategory: persistedPrefs?.selectedCategory || 'all',
  sortBy: persistedPrefs?.sortBy || 'featured',
};

const preferencesSlice = createSlice({
  name: 'preferences',
  initialState,
  reducers: {
    toggleDarkMode(state) {
      state.darkMode = !state.darkMode;
    },
    setSelectedCategory(state, action) {
      state.selectedCategory = action.payload || 'all';
    },
    setSortBy(state, action) {
      state.sortBy = action.payload || 'featured';
    },
    resetPreferences(state) {
      state.selectedCategory = 'all';
      state.sortBy = 'featured';
    },
  },
  extraReducers: (builder) => {
    builder.addCase(resetProductFilters, (state) => {
      state.selectedCategory = 'all';
      state.sortBy = 'featured';
    });
  },
});

export const {
  toggleDarkMode,
  setSelectedCategory,
  setSortBy,
  resetPreferences,
} = preferencesSlice.actions;

export default preferencesSlice.reducer;
