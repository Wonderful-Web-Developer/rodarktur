import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import { FaTruck, FaShieldAlt, FaTags, FaMapMarkerAlt } from 'react-icons/fa';

const getCategoryIcon = (name) => {
  const icons = {
    'Продукты питания': '🍎',
    'Бытовая химия': '🧴',
    'Инструменты': '🔧',
    'Запчасти для техники': '⚙️',
    'Хозтовары': '🧹',
    'Сезонные товары': '❄️',
    'Автотовары': '🚗',
    'Электроинструмент': '🛠️',
    'Ручной инструмент': '🔨',
    'Сад и огород': '🌿',
    'Товары для дома': '🏠',
    'Красота и уход': '💇',
    'Детские товары': '🧸',
    'Зоотовары': '🐾',
    'Канцтовары': '📝',
    'Спорт и отдых': '⚽',
    'Одежда и обувь': '👕',
    'Электроника': '📱',
    'Мебель': '🛋️',
  };
  return icons[name] || '📦';
};

const Home = () => {
  const [categories, setCategories] = useState([]);
  const [latestProducts, setLatestProducts] = useState([]);
  const [discountedProducts, setDiscountedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [categoriesRes, productsRes] = await Promise.all([
          api.get('/categories'),
          api.get('/products?limit=30'),
        ]);
        setCategories(categoriesRes.data.slice(0, 6));
        const allProducts = productsRes.data.products;

        setLatestProducts(allProducts.slice(0, 8));

        const discounted = allProducts
          .filter(p => p.old_price && p.old_price > p.price)
          .map(p => ({
            ...p,
            discountPercent: ((p.old_price - p.price) / p.old_price) * 100,
          }))
          .sort((a, b) => b.discountPercent - a.discountPercent)
          .slice(0, 6);
        setDiscountedProducts(discounted);
      } catch (err) {
        console.error(err);
        setError('Не удалось загрузить данные');
      } finally {
        setLoading(false);
      }
    };
    fetchHomeData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12 text-red-600">
        <p>{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Попробовать снова
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <section className="text-center px-4">
        <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-4">
          Добро пожаловать в <span className="text-blue-600">РОДАРКТУР</span>
        </h1>
        <p className="text-lg md:text-xl text-gray-600 mb-8">
          Ваш универсальный магазин в Онеге и Архангельской области
        </p>
        <Link
          to="/catalog"
          className="inline-block bg-blue-600 text-white px-6 md:px-8 py-3 md:py-4 rounded-lg text-base md:text-lg font-semibold hover:bg-blue-700 transition"
        >
          Перейти в каталог
        </Link>
      </section>

      {discountedProducts.length > 0 && (
        <section className="px-4">
          <h2 className="text-xl md:text-2xl font-bold mb-6">🔥 Горячие скидки</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {discountedProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {categories.length > 0 && (
        <section className="px-4">
          <h2 className="text-xl md:text-2xl font-bold mb-6">Популярные категории</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map(cat => (
              <Link
                key={cat.id}
                to={`/catalog?category=${cat.id}`}
                className="bg-white rounded-lg shadow p-4 md:p-6 text-center hover:shadow-lg transition"
              >
                <div className="text-2xl md:text-3xl mb-2">{getCategoryIcon(cat.name)}</div>
                <h3 className="text-sm md:text-base font-semibold">{cat.name}</h3>
              </Link>
            ))}
          </div>
        </section>
      )}

      {latestProducts.length > 0 && (
        <section className="px-4">
          <div className="flex flex-col sm:flex-row justify-between items-center mb-6">
            <h2 className="text-xl md:text-2xl font-bold">Новинки</h2>
            <Link to="/catalog" className="text-blue-600 hover:underline mt-2 sm:mt-0">
              Все товары →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {latestProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      <section className="bg-gray-50 py-12 px-4 rounded-xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="text-center">
            <FaTruck className="text-3xl md:text-4xl text-blue-600 mx-auto mb-3" />
            <h3 className="font-semibold text-base md:text-lg mb-2">Быстрая доставка</h3>
            <p className="text-sm text-gray-600">По Онеге и всей Архангельской области</p>
          </div>
          <div className="text-center">
            <FaShieldAlt className="text-3xl md:text-4xl text-blue-600 mx-auto mb-3" />
            <h3 className="font-semibold text-base md:text-lg mb-2">Качество</h3>
            <p className="text-sm text-gray-600">Только проверенные товары</p>
          </div>
          <div className="text-center">
            <FaTags className="text-3xl md:text-4xl text-blue-600 mx-auto mb-3" />
            <h3 className="font-semibold text-base md:text-lg mb-2">Скидки и акции</h3>
            <p className="text-sm text-gray-600">Постоянные предложения</p>
          </div>
          <div className="text-center">
            <FaMapMarkerAlt className="text-3xl md:text-4xl text-blue-600 mx-auto mb-3" />
            <h3 className="font-semibold text-base md:text-lg mb-2">Самовывоз</h3>
            <p className="text-sm text-gray-600">Бесплатно из магазина в Онеге</p>
          </div>
        </div>
      </section>

      <section className="text-center bg-blue-50 p-8 rounded-xl">
        <h2 className="text-xl md:text-2xl font-bold mb-4">Для компаний</h2>
        <p className="text-sm md:text-base text-gray-700 mb-6">
          Специальные условия для бизнеса. Оптовые цены, отсрочка платежа, персональный менеджер.
        </p>
        <Link
          to="/register?role=b2b"
          className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          Стать партнёром
        </Link>
      </section>
    </div>
  );
};

export default Home;