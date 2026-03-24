import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { ORDER_STATUSES, STATUS_COLORS, DELIVERY_METHODS } from '../constants/orderStatuses';

const Orders = () => {
  const { user, isLoading: authLoading } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    } else if (user) {
      const fetchOrders = async () => {
        try {
          const res = await api.get('/orders');
          setOrders(res.data);
        } catch (err) {
          console.error(err);
        } finally {
          setLoading(false);
        }
      };
      fetchOrders();
    }
  }, [user, authLoading, navigate]);

  if (authLoading || loading) return <div className="text-center py-8">Загрузка заказов...</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Мои заказы</h1>
      {orders.length === 0 ? (
        <p>У вас пока нет заказов.</p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-white p-4 rounded-lg shadow">
              <div className="flex justify-between items-center mb-2">
                <span className="font-semibold">Заказ №{order.id}</span>
                <span className="text-sm text-gray-500">
                  {new Date(order.created_at).toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <div>
                  <span className="text-sm">Статус: </span>
                  <span className={`font-medium ${STATUS_COLORS[order.status] || 'text-gray-600'}`}>
                    {ORDER_STATUSES[order.status] || order.status}
                  </span>
                </div>
                <div>
                  <span className="font-bold">{order.total} ₽</span>
                </div>
              </div>
              <div className="mt-2 text-sm text-gray-600">
                Способ доставки: {DELIVERY_METHODS[order.delivery_method] || order.delivery_method}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;