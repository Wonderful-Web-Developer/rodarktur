import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../services/api';

const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('');
  const requestSent = useRef(false);
  const completed = useRef(false); // флаг, что уже показали результат

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Неверная ссылка подтверждения');
      completed.current = true;
      return;
    }

    if (requestSent.current) return; // избегаем повторных запросов в рамках одного монтирования
    requestSent.current = true;

    const verify = async () => {
      try {
        const res = await api.get(`/auth/verify-email/${token}`);
        // Если уже завершились (например, из-за ошибки) – не меняем
        if (!completed.current) {
          setStatus('success');
          setMessage(res.data.message);
          completed.current = true;
        }
      } catch (err) {
        if (completed.current) return; // уже есть результат – игнорируем
        if (err.response?.status === 400 && err.response?.data?.message === 'Недействительная или просроченная ссылка подтверждения') {
          // Это может случиться, если второй запрос, но первый был успешен – проверим, не был ли уже success
          // Если ещё не было success, показываем "уже подтверждён"
          setStatus('already_verified');
          setMessage('Email уже был подтверждён. Вы можете войти в систему.');
        } else {
          setStatus('error');
          setMessage(err.response?.data?.message || 'Ошибка подтверждения email');
        }
        completed.current = true;
      }
    };

    verify();
  }, [token]);

  if (status === 'loading') return <div className="text-center py-8">Подтверждение email...</div>;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full bg-white p-8 rounded-lg shadow-md text-center">
        {status === 'success' && (
          <>
            <h2 className="text-2xl font-bold text-green-600 mb-4">Email подтверждён!</h2>
            <p className="mb-6">{message}</p>
            <Link to="/login" className="bg-blue-600 text-white px-4 py-2 rounded">Войти</Link>
          </>
        )}
        {status === 'already_verified' && (
          <>
            <h2 className="text-2xl font-bold text-yellow-600 mb-4">Уже подтверждён</h2>
            <p className="mb-6">{message}</p>
            <Link to="/login" className="bg-blue-600 text-white px-4 py-2 rounded">Войти</Link>
          </>
        )}
        {status === 'error' && (
          <>
            <h2 className="text-2xl font-bold text-red-600 mb-4">Ошибка</h2>
            <p className="mb-6">{message}</p>
            <Link to="/login" className="bg-blue-600 text-white px-4 py-2 rounded">Вернуться на главную</Link>
          </>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;