import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import { logout } from './authSlice';

export const fetchFavorites = createAsyncThunk('favorites/fetch', async () => {
  const response = await api.get('/favorites');
  return response.data;
});

export const addToFavorites = createAsyncThunk('favorites/add', async (productId) => {
  const response = await api.post('/favorites', { productId });
  return response.data;
});

export const removeFromFavorites = createAsyncThunk('favorites/remove', async (productId) => {
  await api.delete(`/favorites/${productId}`);
  return productId;
});

const favoriteSlice = createSlice({
  name: 'favorites',
  initialState: {
    items: [],
    isLoading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchFavorites.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchFavorites.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchFavorites.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message;
      })
      .addCase(addToFavorites.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(removeFromFavorites.fulfilled, (state, action) => {
        state.items = state.items.filter(item => item.product_id !== action.payload);
      })
      // При выходе из аккаунта очищаем избранное
      .addCase(logout, (state) => {
        state.items = [];
      });
  },
});

export default favoriteSlice.reducer;