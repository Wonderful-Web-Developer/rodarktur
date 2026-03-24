import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { toast } from 'react-toastify';
import api from '../services/api';
import { clearCartServer } from '../store/slices/cartSlice';
import PhoneInput from '../components/PhoneInput';
import PostalCodeInput from '../components/PostalCodeInput';

const schema = yup.object().shape({
  name: yup.string()
    .required('ФИО обязательно')
    .min(3, 'Минимум 3 символа')
    .max(100, 'Максимум 100 символов'),
  phone: yup.string()
    .required('Телефон обязателен')
    .test('phone', 'Введите корректный номер', (value) => {
      const digits = value.replace(/\D/g, '');
      return digits.length === 11;
    }),
  email: yup.string()
    .required('Email обязателен')
    .email('Введите корректный email'),
  address: yup.string()
    .when('deliveryMethod', {
      is: (val) => val !== 'pickup',
      then: (schema) => schema.required('Адрес обязателен').min(5, 'Минимум 5 символов'),
      otherwise: (schema) => schema.notRequired(),
    }),
  city: yup.string()
    .when('deliveryMethod', {
      is: (val) => val === 'russian_post',
      then: (schema) => schema.required('Город обязателен'),
      otherwise: (schema) => schema.notRequired(),
    }),
  postalCode: yup.string()
    .when('deliveryMethod', {
      is: (val) => val === 'russian_post',
      then: (schema) => schema
        .required('Индекс обязателен')
        .test('postal', 'Индекс должен содержать 6 цифр', (value) => {
          const digits = value.replace(/\D/g, '');
          return digits.length === 6;
        }),
      otherwise: (schema) => schema.notRequired(),
    }),
  deliveryMethod: yup.string().oneOf(['pickup', 'courier', 'russian_post']),
  paymentMethod: yup.string().oneOf(['card', 'sbp', 'cash']),
  comment: yup.string().optional().max(500, 'Максимум 500 символов'),
});

const Checkout = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { items } = useSelector((state) => state.cart);
  const { user, isLoading: authLoading } = useSelector((state) => state.auth);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const deliveryPrices = {
    pickup: 0,
    courier: 400,
    russian_post: 350,
  };

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      deliveryMethod: 'pickup',
      paymentMethod: 'card',
      name: '',
      phone: '',
      email: '',
      address: '',
      city: '',
      postalCode: '',
      comment: '',
    },
  });

  const deliveryMethod = watch('deliveryMethod');
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryCost = deliveryPrices[deliveryMethod] || 0;
  const total = subtotal + deliveryCost;

  // Заполняем данные из Redux (user)
  useEffect(() => {
    if (user) {
      setValue('name', `${user.first_name || ''} ${user.last_name || ''}`.trim());
      setValue('phone', user.phone || '');
      setValue('email', user.email || '');
    }
  }, [user, setValue]);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
      return;
    }
    if (user && items.length === 0) {
      navigate('/cart');
    }
  }, [user, authLoading, items, navigate]);

  const onSubmit = async (data) => {
    setLoading(true);
    setError('');
    try {
      const orderData = {
        delivery_method: data.deliveryMethod,
        delivery_address: data.deliveryMethod !== 'pickup' ? data.address : null,
        payment_method: data.paymentMethod,
        comment: data.comment,
      };
      await api.post('/orders', orderData);
      dispatch(clearCartServer());
      toast.success('Заказ успешно оформлен!');
      navigate('/orders');
    } catch (err) {
      console.error(err);
      setError('Ошибка при оформлении заказа');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) return <div className="text-center py-8">Загрузка...</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6 text-center">Оформление заказа</h1>

      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded mb-4 max-w-2xl mx-auto">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-2xl mx-auto">
        {/* Способ доставки */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Способ доставки</h2>
          <div className="space-y-2">
            <label className="flex items-center space-x-2">
              <Controller
                name="deliveryMethod"
                control={control}
                render={({ field }) => (
                  <input
                    type="radio"
                    value="pickup"
                    checked={field.value === 'pickup'}
                    onChange={field.onChange}
                    className="form-radio"
                  />
                )}
              />
              <span>Самовывоз (Онега) – бесплатно</span>
            </label>
            <label className="flex items-center space-x-2">
              <Controller
                name="deliveryMethod"
                control={control}
                render={({ field }) => (
                  <input
                    type="radio"
                    value="courier"
                    checked={field.value === 'courier'}
                    onChange={field.onChange}
                    className="form-radio"
                  />
                )}
              />
              <span>Курьер по Архангельску – 400 ₽</span>
            </label>
            <label className="flex items-center space-x-2">
              <Controller
                name="deliveryMethod"
                control={control}
                render={({ field }) => (
                  <input
                    type="radio"
                    value="russian_post"
                    checked={field.value === 'russian_post'}
                    onChange={field.onChange}
                    className="form-radio"
                  />
                )}
              />
              <span>Почта России / СДЭК – 350 ₽</span>
            </label>
          </div>
        </div>

        {/* Адрес доставки (для courier и russian_post) */}
        {deliveryMethod !== 'pickup' && (
          <div className="bg-white p-4 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Адрес доставки</h2>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-gray-700 mb-2">Адрес</label>
                <Controller
                  name="address"
                  control={control}
                  render={({ field }) => (
                    <input
                      {...field}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  )}
                />
                {errors.address && <p className="text-red-500 text-sm mt-1">{errors.address.message}</p>}
              </div>

              {deliveryMethod === 'russian_post' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 mb-2">Город</label>
                    <Controller
                      name="city"
                      control={control}
                      render={({ field }) => (
                        <input
                          {...field}
                          className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                      )}
                    />
                    {errors.city && <p className="text-red-500 text-sm mt-1">{errors.city.message}</p>}
                  </div>
                  <div>
                    <label className="block text-gray-700 mb-2">Индекс</label>
                    <Controller
                      name="postalCode"
                      control={control}
                      render={({ field }) => (
                        <PostalCodeInput
                          name="postalCode"
                          value={field.value}
                          onChange={field.onChange}
                        />
                      )}
                    />
                    {errors.postalCode && <p className="text-red-500 text-sm mt-1">{errors.postalCode.message}</p>}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Контактные данные */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Контактные данные</h2>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-gray-700 mb-2">ФИО</label>
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <input
                    {...field}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                )}
              />
              {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 mb-2">Телефон</label>
                <Controller
                  name="phone"
                  control={control}
                  render={({ field }) => (
                    <PhoneInput
                      name="phone"
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
                {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone.message}</p>}
              </div>
              <div>
                <label className="block text-gray-700 mb-2">Email</label>
                <Controller
                  name="email"
                  control={control}
                  render={({ field }) => (
                    <input
                      type="email"
                      {...field}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  )}
                />
                {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
              </div>
            </div>
          </div>
        </div>

        {/* Способ оплаты */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Способ оплаты</h2>
          <div className="space-y-2">
            <label className="flex items-center space-x-2">
              <Controller
                name="paymentMethod"
                control={control}
                render={({ field }) => (
                  <input
                    type="radio"
                    value="card"
                    checked={field.value === 'card'}
                    onChange={field.onChange}
                    className="form-radio"
                  />
                )}
              />
              <span>Банковская карта</span>
            </label>
            <label className="flex items-center space-x-2">
              <Controller
                name="paymentMethod"
                control={control}
                render={({ field }) => (
                  <input
                    type="radio"
                    value="sbp"
                    checked={field.value === 'sbp'}
                    onChange={field.onChange}
                    className="form-radio"
                  />
                )}
              />
              <span>СБП</span>
            </label>
            <label className="flex items-center space-x-2">
              <Controller
                name="paymentMethod"
                control={control}
                render={({ field }) => (
                  <input
                    type="radio"
                    value="cash"
                    checked={field.value === 'cash'}
                    onChange={field.onChange}
                    className="form-radio"
                  />
                )}
              />
              <span>Наличными при получении</span>
            </label>
          </div>
        </div>

        {/* Комментарий */}
        <div className="bg-white p-4 rounded-lg shadow">
          <label className="block text-gray-700 mb-2">Комментарий к заказу (необязательно)</label>
          <Controller
            name="comment"
            control={control}
            render={({ field }) => (
              <textarea
                {...field}
                rows="3"
                className="w-full border rounded-lg px-3 py-2"
                placeholder="Укажите дополнительные пожелания"
              />
            )}
          />
          {errors.comment && <p className="text-red-500 text-sm mt-1">{errors.comment.message}</p>}
        </div>

        {/* Итого и кнопка */}
        <div className="bg-white p-4 rounded-lg shadow flex justify-between items-center">
          <h2 className="text-xl font-semibold">Итого: {total} ₽</h2>
          <button
            type="submit"
            disabled={loading}
            className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50"
          >
            {loading ? 'Оформление...' : 'Оформить заказ'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Checkout;