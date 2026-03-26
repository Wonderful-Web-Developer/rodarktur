import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const login = createAsyncThunk('auth/login', async ({ email, password, captchaToken }) => {
  const response = await api.post('/auth/login', { email, password, captchaToken });
  localStorage.setItem('token', response.data.token);
  return response.data.user;
});

export const register = createAsyncThunk('auth/register', async (userData) => {
  const response = await api.post('/auth/register', userData);
  // Если сервер вернул токен – значит, это администратор/менеджер или старый пользователь
  if (response.data.token) {
    localStorage.setItem('token', response.data.token);
    return { user: response.data.user, requiresVerification: false };
  } else {
    // Обычный пользователь, требуется подтверждение email
    return { message: response.data.message, requiresVerification: true };
  }
});

export const fetchMe = createAsyncThunk('auth/fetchMe', async () => {
  const response = await api.get('/auth/me');
  return response.data;
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    isLoading: false,
    isInitialized: false,
    error: null,
  },
  reducers: {
    setInitialized: (state) => {
      state.isInitialized = true;
    },
    logout: (state) => {
      state.user = null;
      state.isInitialized = true;
      localStorage.removeItem('token');
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isInitialized = true;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message;
        state.isInitialized = true;
      })
      .addCase(register.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload.requiresVerification) {
          // Не меняем user, просто очищаем ошибки
          state.error = null;
        } else {
          state.user = action.payload.user;
          state.isInitialized = true;
        }
      })
      .addCase(register.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message;
        state.isInitialized = true;
      })
      .addCase(fetchMe.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isInitialized = true;
      })
      .addCase(fetchMe.rejected, (state) => {
        state.isLoading = false;
        state.user = null;
        state.isInitialized = true;
      });
  },
});

export const { setInitialized, logout } = authSlice.actions;
export default authSlice.reducer;