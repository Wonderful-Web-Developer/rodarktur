import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    products: 0,
    orders: 0,
    users: 0,
    revenue: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const productsRes = await api.get('/products?limit=1');
        const ordersRes = await api.get('/orders/admin/all');
        let usersCount = 0;
        try {
          const usersRes = await api.get('/users');
          usersCount = usersRes.data.length;
        } catch (e) {
          console.log('Users endpoint not available');
        }

        const totalRevenue = ordersRes.data.reduce(
          (sum, order) => sum + parseFloat(order.total),
          0
        );

        setStats({
          products: productsRes.data.total || 0,
          orders: ordersRes.data.length,
          users: usersCount,
          revenue: totalRevenue,
        });
        setRecentOrders(ordersRes.data.slice(0, 5));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('ru-RU', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  if (loading) return <div>Загрузка...</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Панель управления</h1>

      {/* Карточки статистики адаптивная сетка */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-blue-100 p-4 rounded-lg">
          <div className="text-sm text-blue-600">Товаров</div>
          <div className="text-2xl font-bold">{stats.products}</div>
        </div>
        <div className="bg-green-100 p-4 rounded-lg">
          <div className="text-sm text-green-600">Заказов</div>
          <div className="text-2xl font-bold">{stats.orders}</div>
        </div>
        <div className="bg-purple-100 p-4 rounded-lg">
          <div className="text-sm text-purple-600">Пользователей</div>
          <div className="text-2xl font-bold">{stats.users}</div>
        </div>
        <div className="bg-yellow-100 p-4 rounded-lg">
          <div className="text-sm text-yellow-600">Выручка</div>
          <div className="text-2xl font-bold">{formatCurrency(stats.revenue)} ₽</div>
        </div>
      </div>

      {/* Таблица последних заказов с прокруткой */}
      <div className="bg-white p-4 rounded-lg shadow overflow-x-auto">
        <h2 className="text-lg font-semibold mb-3">Последние заказы</h2>
        <table className="min-w-full">
          <thead>
            <tr className="border-b">
              <th className="text-left py-2">№</th>
              <th className="text-left py-2">Дата</th>
              <th className="text-left py-2">Сумма</th>
              <th className="text-left py-2">Статус</th>
              <th className="text-left py-2">Действия</th>
            </tr>
          </thead>
          <tbody>
            {recentOrders.map(order => (
              <tr key={order.id} className="border-b">
                <td className="py-2">{order.id}</td>
                <td className="py-2">{new Date(order.order_date).toLocaleDateString()}</td>
                <td className="py-2">{formatCurrency(order.total)} ₽</td>
                <td className="py-2">{order.status}</td>
                <td className="py-2">
                  <Link to={`/admin/orders/${order.id}`} className="text-blue-600">Подробнее</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;