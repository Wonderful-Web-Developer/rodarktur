import React from 'react';
import { useSearchParams } from 'react-router-dom';

const Pagination = ({ currentPage, totalPages }) => {
  const [searchParams, setSearchParams] = useSearchParams();

  const goToPage = (page) => {
    if (page < 1 || page > totalPages) return;
    const params = Object.fromEntries(searchParams);
    params.page = page;
    setSearchParams(params);
  };

  if (totalPages <= 1) return null;

  return (
    <div className="flex justify-center space-x-2">
      <button
        onClick={() => goToPage(currentPage - 1)}
        disabled={currentPage === 1}
        className="px-4 py-2 border rounded disabled:opacity-50 hover:bg-gray-100"
      >
        Назад
      </button>
      <span className="px-4 py-2">
        Страница {currentPage} из {totalPages}
      </span>
      <button
        onClick={() => goToPage(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="px-4 py-2 border rounded disabled:opacity-50 hover:bg-gray-100"
      >
        Вперёд
      </button>
    </div>
  );
};

export default Pagination;