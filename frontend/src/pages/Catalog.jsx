import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { fetchProducts } from '../store/slices/productSlice';
import ProductCard from '../components/ProductCard';
import FilterSidebar from '../components/FilterSidebar';
import Pagination from '../components/Pagination';

const Catalog = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { items, totalPages, isLoading } = useSelector((state) => state.products);
  const [showFilters, setShowFilters] = useState(false);
  const [gotoPage, setGotoPage] = useState('');

  // Парсим параметры из URL
  const currentPage = parseInt(searchParams.get('page')) || 1;
  const category = searchParams.get('category') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const search = searchParams.get('search') || '';
  const inStock = searchParams.get('inStock') === 'true';

  // При изменении параметров загружаем товары
  useEffect(() => {
    const params = {
      page: currentPage,
      limit: 20,
    };
    if (category) params.category = category;
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;
    if (search) params.search = search;
    if (inStock) params.inStock = true;

    dispatch(fetchProducts(params));
  }, [dispatch, currentPage, category, minPrice, maxPrice, search, inStock]);

  const handleFilterChange = (newFilters) => {
    // Обновляем URL, сбрасывая страницу на 1
    setSearchParams({ ...newFilters, page: 1 });
    setShowFilters(false);
  };

  const handleGoToPage = (e) => {
    e.preventDefault();
    const pageNum = parseInt(gotoPage);
    if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
      const params = Object.fromEntries(searchParams);
      params.page = pageNum;
      setSearchParams(params);
      setGotoPage('');
    } else {
      alert(`Введите число от 1 до ${totalPages}`);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <button
        onClick={() => setShowFilters(!showFilters)}
        className="md:hidden bg-blue-600 text-white px-4 py-2 rounded-lg mb-4"
      >
        {showFilters ? 'Скрыть фильтры' : 'Показать фильтры'}
      </button>

      <div className="flex flex-col md:flex-row gap-8">
        <aside className={`md:w-1/4 ${showFilters ? 'block' : 'hidden'} md:block`}>
          <FilterSidebar
            filters={{ category, minPrice, maxPrice, search, inStock }}
            onChange={handleFilterChange}
          />
        </aside>

        <div className="md:w-3/4">
          {isLoading ? (
            <div className="text-center py-8">Загрузка...</div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {items.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              {totalPages > 1 && (
                <div className="flex flex-col items-center mt-8 space-y-4">
                  <Pagination currentPage={currentPage} totalPages={totalPages} />
                  
                  {/* Поле для перехода на страницу */}
                  <form onSubmit={handleGoToPage} className="flex items-center space-x-2">
                    <label htmlFor="goto" className="text-sm">Перейти на страницу:</label>
                    <input
                      type="number"
                      id="goto"
                      min="1"
                      max={totalPages}
                      value={gotoPage}
                      onChange={(e) => setGotoPage(e.target.value)}
                      className="w-16 px-2 py-1 border rounded text-center"
                      placeholder={currentPage}
                    />
                    <button
                      type="submit"
                      className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
                    >
                      OK
                    </button>
                  </form>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Catalog;