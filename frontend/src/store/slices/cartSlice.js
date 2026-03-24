import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import { logout } from './authSlice'; // импортируем logout action

const GUEST_CART_KEY = 'guestCart';

const loadGuestCart = () => {
  try {
    const saved = localStorage.getItem(GUEST_CART_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const saveGuestCart = (items) => {
  try {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  } catch (e) {
    console.error('Failed to save guest cart', e);
  }
};

export const fetchCart = createAsyncThunk('cart/fetchCart', async () => {
  const response = await api.get('/cart');
  return response.data;
});

export const addToCartServer = createAsyncThunk('cart/addToCartServer', async ({ productId, quantity }) => {
  await api.post('/cart', { productId, quantity });
  const response = await api.get('/cart');
  return response.data;
});

export const updateCartItemServer = createAsyncThunk('cart/updateCartItemServer', async ({ itemId, quantity }) => {
  await api.put(`/cart/${itemId}`, { quantity });
  const response = await api.get('/cart');
  return response.data;
});

export const removeCartItemServer = createAsyncThunk('cart/removeCartItemServer', async (itemId) => {
  await api.delete(`/cart/${itemId}`);
  const response = await api.get('/cart');
  return response.data;
});

export const clearCartServer = createAsyncThunk('cart/clearCartServer', async () => {
  await api.delete('/cart');
  return [];
});

export const mergeGuestCart = createAsyncThunk('cart/mergeGuestCart', async (_, { getState, dispatch }) => {
  const { cart } = getState();
  const guestItems = cart.items;
  if (guestItems.length === 0) return;

  for (const item of guestItems) {
    await api.post('/cart', { productId: item.product_id, quantity: item.quantity });
  }
  localStorage.removeItem(GUEST_CART_KEY);
  const response = await api.get('/cart');
  return response.data;
});

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: loadGuestCart(),
    isLoading: false,
    error: null,
  },
  reducers: {
    guestAddItem: (state, action) => {
      const { productId, quantity, product } = action.payload;
      const existing = state.items.find(item => item.product_id === productId);
      if (existing) {
        existing.quantity += quantity;
      } else {
        state.items.push({
          product_id: productId,
          quantity,
          name: product.name,
          price: product.price,
          images: product.images,
          stock: product.stock,
        });
      }
      saveGuestCart(state.items);
    },
    guestUpdateItem: (state, action) => {
      const { productId, quantity } = action.payload;
      const index = state.items.findIndex(item => item.product_id === productId);
      if (index !== -1) {
        if (quantity <= 0) {
          state.items.splice(index, 1);
        } else {
          state.items[index].quantity = quantity;
        }
        saveGuestCart(state.items);
      }
    },
    guestRemoveItem: (state, action) => {
      state.items = state.items.filter(item => item.product_id !== action.payload);
      saveGuestCart(state.items);
    },
    guestClear: (state) => {
      state.items = [];
      saveGuestCart(state.items);
    },
    setGuestCart: (state) => {
      state.items = loadGuestCart();
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message;
      })
      .addCase(addToCartServer.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(updateCartItemServer.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(removeCartItemServer.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(clearCartServer.fulfilled, (state) => {
        state.items = [];
      })
      .addCase(mergeGuestCart.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      // При выходе из аккаунта загружаем гостевую корзину
      .addCase(logout, (state) => {
        state.items = loadGuestCart();
      });
  },
});

export const { guestAddItem, guestUpdateItem, guestRemoveItem, guestClear, setGuestCart } = cartSlice.actions;
export default cartSlice.reducer;