import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import ReCAPTCHA from 'react-google-recaptcha';
import { register as registerAction } from '../store/slices/authSlice';
import { mergeGuestCart, fetchCart } from '../store/slices/cartSlice';
import { fetchFavorites } from '../store/slices/favoriteSlice';
import PhoneInput from '../components/PhoneInput';

const schema = yup.object().shape({
  email: yup.string()
    .required('Email обязателен')
    .email('Введите корректный email'),
  password: yup.string()
    .required('Пароль обязателен')
    .min(6, 'Пароль должен быть не менее 6 символов')
    .matches(/[a-zA-Z]/, 'Пароль должен содержать латинские буквы')
    .matches(/[0-9]/, 'Пароль должен содержать цифры'),
  confirmPassword: yup.string()
    .required('Подтвердите пароль')
    .oneOf([yup.ref('password')], 'Пароли не совпадают'),
  first_name: yup.string().optional(),
  last_name: yup.string().optional(),
  phone: yup.string()
    .required('Телефон обязателен')
    .test('phone', 'Введите корректный номер', (value) => {
      const digits = value.replace(/\D/g, '');
      return digits.length === 11;
    }),
  company_name: yup.string().optional(),
  role: yup.string().oneOf(['customer', 'b2b']),
});

const Register = () => {
  const [captchaToken, setCaptchaToken] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading, error } = useSelector((state) => state.auth);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { role: 'customer' }
  });

  const selectedRole = watch('role');

  const handleCaptchaChange = (token) => {
    setCaptchaToken(token);
  };

  const onSubmit = async (data) => {
    if (!captchaToken) {
      alert('Пожалуйста, подтвердите, что вы не робот');
      return;
    }

    // Очищаем телефон от всех символов, кроме цифр, и добавляем '+'
    const cleanPhone = data.phone.replace(/\D/g, '');
    const normalizedPhone = cleanPhone.startsWith('7') ? `+${cleanPhone}` : cleanPhone;

    const cleanedData = { ...data, phone: normalizedPhone };

    try {
      const response = await dispatch(registerAction({ ...cleanedData, captchaToken })).unwrap();
      if (response.requiresVerification) {
        setSuccessMessage(response.message);
      } else {
        const guestItems = JSON.parse(localStorage.getItem('guestCart') || '[]');
        if (guestItems.length > 0) {
          await dispatch(mergeGuestCart());
        } else {
          await dispatch(fetchCart());
        }
        await dispatch(fetchFavorites());
        navigate('/');
      }
    } catch (err) {
      // ошибка уже в состоянии Redux
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white p-8 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-6 text-center">Регистрация</h2>
        {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}
        {successMessage && (
          <div className="bg-green-100 text-green-700 p-3 rounded mb-4">
            {successMessage}
          </div>
        )}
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
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Телефон</label>
            <PhoneInput
              name="phone"
              onChange={(e) => setValue('phone', e.target.value)}
              placeholder="+7 (___) ___-__-__"
            />
            {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone.message}</p>}
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Пароль</label>
            <input
              type="password"
              {...register('password')}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>}
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Подтверждение пароля</label>
            <input
              type="password"
              {...register('confirmPassword')}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            {errors.confirmPassword && <p className="text-red-500 text-sm mt-1">{errors.confirmPassword.message}</p>}
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Тип аккаунта</label>
            <select
              {...register('role')}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="customer">Частное лицо (B2C)</option>
              <option value="b2b">Компания (B2B)</option>
            </select>
          </div>

          {selectedRole === 'customer' && (
            <>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Имя</label>
                <input
                  type="text"
                  {...register('first_name')}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                {errors.first_name && <p className="text-red-500 text-sm mt-1">{errors.first_name.message}</p>}
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Фамилия</label>
                <input
                  type="text"
                  {...register('last_name')}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                {errors.last_name && <p className="text-red-500 text-sm mt-1">{errors.last_name.message}</p>}
              </div>
            </>
          )}

          {selectedRole === 'b2b' && (
            <div className="mb-4">
              <label className="block text-gray-700 mb-2">Название компании</label>
              <input
                type="text"
                {...register('company_name')}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              {errors.company_name && <p className="text-red-500 text-sm mt-1">{errors.company_name.message}</p>}
            </div>
          )}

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
            {isLoading ? 'Регистрация...' : 'Зарегистрироваться'}
          </button>
        </form>
        <p className="mt-4 text-center">
          Уже есть аккаунт? <Link to="/login" className="text-blue-600 hover:underline">Войти</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;