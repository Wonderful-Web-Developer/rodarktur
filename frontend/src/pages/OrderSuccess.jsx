import React, { useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { clearCartServer } from '../store/slices/cartSlice';

const OrderSuccess = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(clearCartServer());
  }, [dispatch]);

  return (
    <div className="text-center py-12">
      <h1 className="text-3xl font-bold text-green-600 mb-4">Спасибо за заказ!</h1>
      <p className="text-lg mb-4">Ваш заказ №{orderId} успешно оплачен.</p>
      <p className="mb-6">Мы отправили подтверждение на вашу электронную почту.</p>
      <Link to="/orders" className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">
        Перейти к заказам
      </Link>
    </div>
  );
};

export default OrderSuccess;