import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import { toast } from 'react-toastify';

const AdminUserDetail = () => {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get(`/users/${id}`);
        setUser(res.data);
      } catch (err) {
        toast.error('Ошибка загрузки пользователя');
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [id]);

  if (loading) return <div>Загрузка...</div>;
  if (!user) return <div>Пользователь не найден</div>;

  const formatDate = (dateString) => {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleString('ru-RU');
  };

  const roleMap = {
    customer: 'Клиент (B2C)',
    b2b: 'Компания (B2B)',
    manager: 'Менеджер',
    admin: 'Администратор'
  };

  const isB2B = user.role === 'b2b';
  const isCustomer = user.role === 'customer';

  return (
    <div className="container mx-auto px-4 py-8">
      <Link to="/admin/users" className="text-blue-600 hover:underline mb-4 inline-block">
        ← Назад к списку
      </Link>
      <h1 className="text-2xl font-bold mb-4">Детали пользователя</h1>
      <div className="bg-white shadow rounded-lg p-6 max-w-2xl">
        <div className="space-y-3">
          <p><strong>ID:</strong> {user.id}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Телефон:</strong> {user.phone || '—'}</p>

          {/* Для частных лиц показываем имя и фамилию */}
          {isCustomer && (
            <>
              <p><strong>Имя:</strong> {user.first_name || '—'} {user.last_name || ''}</p>
            </>
          )}

          {/* Для компаний показываем название компании и кредитный лимит */}
          {isB2B && (
            <>
              <p><strong>Компания:</strong> {user.company_name || '—'}</p>
              <p><strong>Кредитный лимит:</strong> {user.credit_limit || 0} ₽</p>
            </>
          )}

          {/* Для всех показываем роль */}
          <p><strong>Роль:</strong> {roleMap[user.role] || user.role}</p>

          {/* Дата регистрации для всех */}
          <p><strong>Дата регистрации:</strong> {formatDate(user.created_at)}</p>

          {/* Для менеджеров и админов можно добавить дополнительные поля при необходимости, но кредитный лимит не показываем */}
        </div>
      </div>
    </div>
  );
};

export default AdminUserDetail;