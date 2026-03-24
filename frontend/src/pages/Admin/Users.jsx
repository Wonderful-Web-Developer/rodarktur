import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { toast } from 'react-toastify';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingLimits, setEditingLimits] = useState({});

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users');
      setUsers(res.data);
    } catch (err) {
      console.error(err);
      toast.error('Ошибка загрузки пользователей');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.put(`/users/${userId}/role`, { role: newRole });
      toast.success('Роль обновлена');
      fetchUsers();
    } catch (err) {
      toast.error('Ошибка обновления роли');
    }
  };

  const handleCreditLimitChange = (userId, value) => {
    setEditingLimits({ ...editingLimits, [userId]: value });
  };

  const saveCreditLimit = async (userId) => {
    const newLimit = editingLimits[userId];
    if (newLimit === undefined) return;

    const parsed = parseFloat(newLimit);
    if (isNaN(parsed) || parsed < 0) {
      toast.error('Введите корректное число (≥ 0)');
      return;
    }

    try {
      await api.put(`/users/${userId}/credit-limit`, { credit_limit: parsed });
      toast.success('Кредитный лимит обновлён');
      setUsers(prev =>
        prev.map(u => (u.id === userId ? { ...u, credit_limit: parsed } : u))
      );
      setEditingLimits(prev => {
        const newState = { ...prev };
        delete newState[userId];
        return newState;
      });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Ошибка обновления лимита');
    }
  };

  if (loading) return <div>Загрузка...</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-4">Управление пользователями</h1>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border">
          <thead>
            <tr>
              <th className="py-2 px-4 border">ID</th>
              <th className="py-2 px-4 border">Email</th>
              <th className="py-2 px-4 border">Телефон</th>
              <th className="py-2 px-4 border">Имя</th>
              <th className="py-2 px-4 border">Фамилия</th>
              <th className="py-2 px-4 border">Компания</th>
              <th className="py-2 px-4 border">Роль</th>
              <th className="py-2 px-4 border">Кредитный лимит</th>
              <th className="py-2 px-4 border">Действия</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id}>
                <td className="py-2 px-4 border">{user.id}</td>
                <td className="py-2 px-4 border">{user.email}</td>
                <td className="py-2 px-4 border">{user.phone || '-'}</td>
                <td className="py-2 px-4 border">{user.first_name || '-'}</td>
                <td className="py-2 px-4 border">{user.last_name || '-'}</td>
                <td className="py-2 px-4 border">{user.company_name || '-'}</td>
                <td className="py-2 px-4 border">
                  <select
                    value={user.role}
                    onChange={(e) => handleRoleChange(user.id, e.target.value)}
                    className="border rounded p-1"
                  >
                    <option value="customer">Клиент (B2C)</option>
                    <option value="b2b">Компания (B2B)</option>
                    <option value="manager">Менеджер</option>
                    <option value="admin">Админ</option>
                  </select>
                </td>
                <td className="py-2 px-4 border">
                  {user.role === 'b2b' ? (
                    <div className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={editingLimits[user.id] !== undefined ? editingLimits[user.id] : user.credit_limit || 0}
                        onChange={(e) => handleCreditLimitChange(user.id, e.target.value)}
                        className="border rounded p-1 w-24"
                        placeholder="0"
                      />
                      {(editingLimits[user.id] !== undefined && editingLimits[user.id] !== user.credit_limit) && (
                        <button
                          onClick={() => saveCreditLimit(user.id)}
                          className="bg-green-600 text-white px-2 py-1 rounded text-sm hover:bg-green-700"
                        >
                          ✓
                        </button>
                      )}
                    </div>
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </td>
                <td className="py-2 px-4 border">
                  <Link to={`/admin/users/${user.id}`} className="text-blue-600 hover:underline">
                    Просмотр
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminUsers;