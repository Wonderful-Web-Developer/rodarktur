import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import { toast } from 'react-toastify';
import {
  ORDER_STATUSES,
  PAYMENT_STATUSES,
  DELIVERY_METHODS,
  PAYMENT_METHODS,
} from '../../constants/orderStatuses';

const AdminOrderDetail = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    try {
      const res = await api.get(`/orders/admin/${id}`);
      setOrder(res.data);
    } catch (err) {
      toast.error('Ошибка загрузки заказа');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (newStatus) => {
    try {
      await api.put(`/orders/admin/${id}/status`, { status: newStatus });
      toast.success('Статус обновлён');
      fetchOrder();
    } catch (err) {
      toast.error('Ошибка');
    }
  };

  if (loading) return <div>Загрузка...</div>;
  if (!order) return <div>Заказ не найден</div>;

  const deliveryMethodRussian = DELIVERY_METHODS[order.delivery_method] || order.delivery_method;
  const paymentMethodRussian = PAYMENT_METHODS[order.payment_method] || order.payment_method;
  const paymentStatusRussian = PAYMENT_STATUSES[order.payment_status] || order.payment_status;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-4">Заказ №{order.id}</h1>

      {/* Информационные блоки – на мобильных вертикально, на md сетка */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-white p-4 rounded shadow">
          <h2 className="font-semibold mb-2">Информация о заказе</h2>
          <p>Дата: {new Date(order.order_date).toLocaleString()}</p>
          <p>
            Статус заказа:{' '}
            <select
              value={order.status}
              onChange={(e) => updateStatus(e.target.value)}
              className="ml-2 border rounded p-1"
            >
              {Object.entries(ORDER_STATUSES).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </p>
          <p>Способ доставки: {deliveryMethodRussian}</p>
          <p>Адрес доставки: {order.delivery_address || 'самовывоз'}</p>
          <p>Способ оплаты: {paymentMethodRussian}</p>
          <p>Статус оплаты: {paymentStatusRussian}</p>
          <p>Комментарий: {order.comment || '-'}</p>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <h2 className="font-semibold mb-2">Информация о покупателе</h2>
          <p>Email: {order.email}</p>
          <p>Имя: {order.first_name} {order.last_name}</p>
          <p>Телефон: {order.phone || '-'}</p>
        </div>
      </div>

      <h2 className="text-xl font-semibold mb-2">Состав заказа</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border">
          <thead>
            <tr>
              <th className="py-2 px-4 border">Товар</th>
              <th className="py-2 px-4 border">Цена</th>
              <th className="py-2 px-4 border">Количество</th>
              <th className="py-2 px-4 border">Сумма</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.id}>
                <td className="py-2 px-4 border">
                  <Link to={`/product/${item.product_id}`} className="text-blue-600 hover:underline">
                    {item.name}
                  </Link>
                </td>
                <td className="py-2 px-4 border">{item.price} ₽</td>
                <td className="py-2 px-4 border">{item.quantity}</td>
                <td className="py-2 px-4 border">{item.price * item.quantity} ₽</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="font-bold">
              <td colSpan="3" className="text-right py-2 px-4 border">Итого:</td>
              <td className="py-2 px-4 border">{order.total} ₽</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};

export default AdminOrderDetail;