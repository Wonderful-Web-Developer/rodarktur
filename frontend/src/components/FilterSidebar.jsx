import React, { useState, useEffect } from 'react';
import api from '../services/api';

const FilterSidebar = ({ filters, onChange }) => {
  const [categories, setCategories] = useState([]);
  const [localFilters, setLocalFilters] = useState(filters);
  const [priceRange, setPriceRange] = useState({
    min: filters.minPrice || '',
    max: filters.maxPrice || '',
  });

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/categories');
        setCategories(res.data);
      } catch (err) {
        console.error('Failed to fetch categories', err);
      }
    };
    fetchCategories();
  }, []);

  const handleCategoryChange = (e) => {
    const category = e.target.value;
    setLocalFilters({ ...localFilters, category });
    onChange({ ...localFilters, category });
  };

  const handlePriceChange = (e) => {
    const { name, value } = e.target;
    setPriceRange({ ...priceRange, [name]: value });
  };

  const applyPriceFilter = () => {
    const newFilters = { ...localFilters, minPrice: priceRange.min, maxPrice: priceRange.max };
    setLocalFilters(newFilters);
    onChange(newFilters);
  };

  const handleStockChange = (e) => {
    const inStock = e.target.checked;
    setLocalFilters({ ...localFilters, inStock });
    onChange({ ...localFilters, inStock });
  };

  const handleSearchChange = (e) => {
    const search = e.target.value;
    setLocalFilters({ ...localFilters, search });
  };

  const applySearch = (e) => {
    e.preventDefault();
    onChange(localFilters);
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow">
      <h3 className="font-semibold text-lg mb-4">Фильтры</h3>

      {/* Поиск */}
      <form onSubmit={applySearch} className="mb-4">
        <label className="block text-sm font-medium mb-1">Поиск</label>
        <div className="flex">
          <input
            type="text"
            value={localFilters.search || ''}
            onChange={handleSearchChange}
            placeholder="Название товара..."
            className="flex-1 px-3 py-2 border rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded-r-lg hover:bg-blue-700"
          >
            Найти
          </button>
        </div>
      </form>

      {/* Категории */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Категория</label>
        <select
          value={localFilters.category || ''}
          onChange={handleCategoryChange}
          className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          <option value="">Все категории</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Цена */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Цена</label>
        <div className="flex space-x-2">
          <input
            type="number"
            name="min"
            value={priceRange.min}
            onChange={handlePriceChange}
            placeholder="от"
            className="w-1/2 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <input
            type="number"
            name="max"
            value={priceRange.max}
            onChange={handlePriceChange}
            placeholder="до"
            className="w-1/2 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
        <button
          onClick={applyPriceFilter}
          className="mt-2 w-full bg-gray-200 text-gray-800 py-2 rounded-lg hover:bg-gray-300"
        >
          Применить цену
        </button>
      </div>

      {/* Наличие */}
      <div className="mb-4">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={localFilters.inStock || false}
            onChange={handleStockChange}
            className="mr-2"
          />
          <span className="text-sm">Только в наличии</span>
        </label>
      </div>

      {/* Сброс фильтров */}
      <button
        onClick={() => {
          const reset = { category: '', minPrice: '', maxPrice: '', inStock: false, search: '' };
          setLocalFilters(reset);
          setPriceRange({ min: '', max: '' });
          onChange(reset);
        }}
        className="w-full bg-red-500 text-white py-2 rounded-lg hover:bg-red-600"
      >
        Сбросить фильтры
      </button>
    </div>
  );
};

export default FilterSidebar;