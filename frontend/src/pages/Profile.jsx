import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { FaUser, FaEnvelope, FaPhone, FaBuilding, FaShoppingBag, FaHeart } from 'react-icons/fa';
import api from '../services/api';

const Profile = () => {
  const { user } = useSelector((state) => state.auth);
  const [stats, setStats] = useState({
    ordersCount: 0,
    favoritesCount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      if (!user) return;
      try {
        const [ordersRes, favoritesRes] = await Promise.all([
          api.get('/orders'),
          api.get('/favorites'),
        ]);
        setStats({
          ordersCount: ordersRes.data.length,
          favoritesCount: favoritesRes.data.length,
        });
      } catch (err) {
        console.error('Ошибка загрузки статистики:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [user]);

  if (!user) return null;

  const initials = user.role === 'b2b' && user.company_name
    ? user.company_name[0].toUpperCase()
    : (user.first_name?.[0] || user.email[0]).toUpperCase();

  const pageTitle = user.role === 'b2b' ? 'Личный кабинет компании' : 'Личный кабинет';

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-center">{pageTitle}</h1>
      
      <div className="bg-white rounded-lg shadow-lg overflow-hidden max-w-4xl mx-auto">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-6 py-8 text-white">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
            <div className="w-20 h-20 rounded-full bg-white text-blue-600 flex items-center justify-center text-3xl font-bold">
              {initials}
            </div>
            <div className="text-center sm:text-left">
              <h2 className="text-2xl font-semibold">
                {user.role === 'b2b' && user.company_name
                  ? user.company_name
                  : (user.first_name || user.last_name
                      ? `${user.first_name || ''} ${user.last_name || ''}`.trim()
                      : 'Пользователь')}
              </h2>
              <p className="text-blue-100">{user.email}</p>
            </div>
          </div>
        </div>

        <div className="p-6 grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold border-b pb-2">
              {user.role === 'b2b' ? 'Информация о компании' : 'Контактная информация'}
            </h3>
            
            <div className="flex items-center text-gray-700">
              <FaEnvelope className="mr-3 text-gray-400 flex-shrink-0" />
              <span className="break-all">{user.email}</span>
            </div>
            
            <div className="flex items-center text-gray-700">
              <FaPhone className="mr-3 text-gray-400 flex-shrink-0" />
              <span>{user.phone || 'Не указан'}</span>
            </div>

            {user.role === 'b2b' && user.company_name && (
              <div className="flex items-center text-gray-700">
                <FaBuilding className="mr-3 text-gray-400 flex-shrink-0" />
                <span>{user.company_name}</span>
              </div>
            )}

            {user.role === 'customer' && (
              <>
                <div className="flex items-center text-gray-700">
                  <FaUser className="mr-3 text-gray-400 flex-shrink-0" />
                  <span>{user.first_name || 'Не указано'} {user.last_name || ''}</span>
                </div>
                <div className="flex items-center text-gray-700">
                  <span className="text-gray-600">Тип аккаунта: Частное лицо</span>
                </div>
              </>
            )}

            {user.role === 'b2b' && (
              <>
                <div className="flex items-center text-gray-700">
                  <span className="text-gray-600">Тип аккаунта: Компания (B2B)</span>
                </div>
                <div className="mt-2 p-3 bg-green-50 rounded-lg">
                  <span className="font-medium">Кредитный лимит: </span>
                  <span className="text-green-600 font-bold">{user.credit_limit || 0} ₽</span>
                </div>
              </>
            )}
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold border-b pb-2">Статистика</h3>
            {loading ? (
              <p>Загрузка...</p>
            ) : (
              <>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <FaShoppingBag className="mr-3 text-blue-500" />
                    <span>Заказов</span>
                  </div>
                  <span className="font-bold text-xl">{stats.ordersCount}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <FaHeart className="mr-3 text-red-500" />
                    <span>В избранном</span>
                  </div>
                  <span className="font-bold text-xl">{stats.favoritesCount}</span>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="bg-gray-50 px-6 py-4 flex flex-wrap gap-4">
          <Link
            to="/orders"
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            Мои заказы
          </Link>
          <Link
            to="/favorites"
            className="bg-red-500 text-white px-6 py-2 rounded-lg hover:bg-red-600 transition"
          >
            Избранное
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Profile;