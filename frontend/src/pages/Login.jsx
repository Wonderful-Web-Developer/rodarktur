import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import ReCAPTCHA from 'react-google-recaptcha';
import { login } from '../store/slices/authSlice';
import { mergeGuestCart, fetchCart } from '../store/slices/cartSlice';
import { fetchFavorites } from '../store/slices/favoriteSlice';
import api from '../services/api';

const schema = yup.object().shape({
  email: yup.string()
    .required('Email обязателен')
    .email('Введите корректный email'),
  password: yup.string()
    .required('Пароль обязателен')
    .min(6, 'Пароль должен быть не менее 6 символов'),
});

const Login = () => {
  const [captchaToken, setCaptchaToken] = useState(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading, error } = useSelector((state) => state.auth);

  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    resolver: yupResolver(schema)
  });
  const emailValue = watch('email');

  const handleCaptchaChange = (token) => {
    setCaptchaToken(token);
  };

  const resendVerification = async () => {
    if (!emailValue) {
      alert('Введите email');
      return;
    }
    try {
      await api.post('/auth/resend-verification', { email: emailValue });
      alert('Письмо отправлено повторно');
    } catch (err) {
      alert('Ошибка при отправке письма');
    }
  };

  const onSubmit = async (data) => {
    if (!captchaToken) {
      alert('Пожалуйста, подтвердите, что вы не робот');
      return;
    }
    const result = await dispatch(login({ email: data.email, password: data.password, captchaToken }));
    if (login.fulfilled.match(result)) {
      const guestItems = JSON.parse(localStorage.getItem('guestCart') || '[]');
      if (guestItems.length > 0) {
        await dispatch(mergeGuestCart());
      } else {
        await dispatch(fetchCart());
      }
      await dispatch(fetchFavorites());
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full bg-white p-8 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-6 text-center">Вход</h2>
        {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Email</label>
            <input
              type="email"
              {...register('email')}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
          </div>
          <div className="mb-6">
            <label className="block text-gray-700 mb-2">Пароль</label>
            <input
              type="password"
              {...register('password')}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>}
          </div>
          <div className="mb-4 flex justify-center">
            <ReCAPTCHA
              sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
              onChange={handleCaptchaChange}
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading ? 'Вход...' : 'Войти'}
          </button>
        </form>
        {error && error.includes('не подтверждён') && (
          <div className="mt-2 text-center">
            <button
              onClick={resendVerification}
              className="text-blue-600 hover:underline text-sm"
            >
              Отправить письмо повторно
            </button>
          </div>
        )}
        <p className="mt-2 text-center">
          <Link to="/forgot-password" className="text-blue-600 hover:underline text-sm">
            Забыли пароль?
          </Link>
        </p>
        <p className="mt-4 text-center">
          Нет аккаунта? <Link to="/register" className="text-blue-600 hover:underline">Зарегистрироваться</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;