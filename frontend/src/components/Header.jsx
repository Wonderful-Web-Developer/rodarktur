import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import { FaShoppingCart, FaHeart, FaUser, FaThLarge, FaBars, FaTimes } from 'react-icons/fa';
import { useState } from 'react';

const Header = () => {
  const { user } = useSelector((state) => state.auth);
  const cartItems = useSelector((state) => state.cart.items);
  const favoriteItems = useSelector((state) => state.favorites.items);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
    setIsMenuOpen(false);
  };

  const isStaff = user && (user.role === 'admin' || user.role === 'manager');
  const cartCount = cartItems.length;
  const favCount = favoriteItems.length;

  // Определяем отображаемое имя пользователя
  const displayName = user
    ? user.role === 'b2b' && user.company_name
      ? user.company_name
      : user.first_name || user.email
    : '';

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className="bg-white shadow-md relative">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold text-blue-600">
          РОДАРКТУР
        </Link>

        {/* Десктопная навигация */}
        <nav className="hidden md:flex items-center space-x-6">
          <Link
            to="/catalog"
            className="bg-gradient-to-r from-blue-500 to-blue-700 text-white px-6 py-2 rounded-full shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-105 flex items-center gap-2"
          >
            <FaThLarge />
            <span>Каталог</span>
          </Link>

          {!isStaff && (
            <Link to="/cart" className="relative text-gray-700 hover:text-blue-600">
              <FaShoppingCart size={20} />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
          )}

          {user && !isStaff && (
            <Link to="/favorites" className="relative text-gray-700 hover:text-blue-600">
              <FaHeart size={20} />
              {favCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {favCount}
                </span>
              )}
            </Link>
          )}

          {user ? (
            <div className="relative group">
              <button className="flex items-center space-x-1 focus:outline-none text-gray-700">
                <FaUser />
                <span>{displayName}</span>
              </button>
              <div className="absolute right-0 mt-2 w-48 bg-white border rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                {!isStaff ? (
                  <>
                    <Link to="/profile" className="block px-4 py-2 hover:bg-gray-100">
                      Профиль
                    </Link>
                    <Link to="/orders" className="block px-4 py-2 hover:bg-gray-100">
                      Заказы
                    </Link>
                  </>
                ) : (
                  <>
                    <Link to="/admin/products" className="block px-4 py-2 hover:bg-gray-100">
                      Товары
                    </Link>
                    <Link to="/admin/categories" className="block px-4 py-2 hover:bg-gray-100">
                      Категории
                    </Link>
                    {user.role === 'admin' && (
                      <>
                        <Link to="/admin/orders" className="block px-4 py-2 hover:bg-gray-100">
                          Заказы
                        </Link>
                        <Link to="/admin/users" className="block px-4 py-2 hover:bg-gray-100">
                          Пользователи
                        </Link>
                        <Link to="/admin" className="block px-4 py-2 hover:bg-gray-100">
                          Дашборд
                        </Link>
                      </>
                    )}
                  </>
                )}
                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-4 py-2 hover:bg-gray-100"
                >
                  Выйти
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Link
                to="/login"
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Войти
              </Link>
              <Link
                to="/register"
                className="bg-gray-200 text-gray-800 px-4 py-2 rounded hover:bg-gray-300"
              >
                Регистрация
              </Link>
            </div>
          )}
        </nav>

        {/* Мобильные иконки */}
        <div className="flex md:hidden items-center space-x-4">
          {!isStaff && (
            <Link to="/cart" className="relative text-gray-700">
              <FaShoppingCart size={20} />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
          )}
          {user && !isStaff && (
            <Link to="/favorites" className="relative text-gray-700">
              <FaHeart size={20} />
              {favCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {favCount}
                </span>
              )}
            </Link>
          )}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="text-gray-700 focus:outline-none"
          >
            {isMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
          </button>
        </div>
      </div>

      {/* Мобильное меню */}
      {isMenuOpen && (
        <div className="md:hidden absolute top-full left-0 w-full bg-white shadow-lg z-40 py-4 px-4 border-t">
          <nav className="flex flex-col space-y-3">
            <Link
              to="/catalog"
              onClick={closeMenu}
              className="bg-gradient-to-r from-blue-500 to-blue-700 text-white px-4 py-2 rounded-full text-center"
            >
              Каталог
            </Link>
            {user ? (
              <>
                {!isStaff && (
                  <>
                    <Link to="/profile" onClick={closeMenu} className="text-gray-700 hover:bg-gray-100 px-4 py-2 rounded">
                      Профиль
                    </Link>
                    <Link to="/orders" onClick={closeMenu} className="text-gray-700 hover:bg-gray-100 px-4 py-2 rounded">
                      Заказы
                    </Link>
                  </>
                )}
                {isStaff && (
                  <>
                    <Link to="/admin/products" onClick={closeMenu} className="text-gray-700 hover:bg-gray-100 px-4 py-2 rounded">
                      Товары
                    </Link>
                    <Link to="/admin/categories" onClick={closeMenu} className="text-gray-700 hover:bg-gray-100 px-4 py-2 rounded">
                      Категории
                    </Link>
                    {user.role === 'admin' && (
                      <>
                        <Link to="/admin/orders" onClick={closeMenu} className="text-gray-700 hover:bg-gray-100 px-4 py-2 rounded">
                          Заказы
                        </Link>
                        <Link to="/admin/users" onClick={closeMenu} className="text-gray-700 hover:bg-gray-100 px-4 py-2 rounded">
                          Пользователи
                        </Link>
                        <Link to="/admin" onClick={closeMenu} className="text-gray-700 hover:bg-gray-100 px-4 py-2 rounded">
                          Дашборд
                        </Link>
                      </>
                    )}
                  </>
                )}
                <button
                  onClick={handleLogout}
                  className="text-left text-gray-700 hover:bg-gray-100 px-4 py-2 rounded"
                >
                  Выйти
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="bg-blue-600 text-white px-4 py-2 rounded text-center"
                >
                  Войти
                </Link>
                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="bg-gray-200 text-gray-800 px-4 py-2 rounded text-center"
                >
                  Регистрация
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;