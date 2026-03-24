import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import ProductCard from '../components/ProductCard';

const Favorites = () => {
  const { user, isLoading: authLoading } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    } else if (user) {
      const fetchFavorites = async () => {
        try {
          const res = await api.get('/favorites');
          setFavorites(res.data);
        } catch (err) {
          console.error(err);
        } finally {
          setLoading(false);
        }
      };
      fetchFavorites();
    }
  }, [user, authLoading, navigate]);

  if (authLoading || loading) return <div className="text-center py-8">Загрузка...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Избранное</h1>
      {favorites.length === 0 ? (
        <p>У вас нет избранных товаров</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map(item => <ProductCard key={item.product_id} product={item} />)}
        </div>
      )}
    </div>
  );
};

export default Favorites;