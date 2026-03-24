import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import {
  fetchCart,
  updateCartItemServer,
  removeCartItemServer,
  clearCartServer,
  guestUpdateItem,
  guestRemoveItem,
  guestClear,
} from '../store/slices/cartSlice';
import CartItem from '../components/CartItem';
import { toast } from 'react-toastify';

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, isLoading, error } = useSelector((state) => state.cart);
  const { user, isLoading: authLoading } = useSelector((state) => state.auth);

  useEffect(() => {
    if (user && !authLoading) {
      dispatch(fetchCart());
    }
  }, [user, authLoading, dispatch]);

  const handleUpdateQuantity = (item, quantity) => {
    if (user) {
      dispatch(updateCartItemServer({ itemId: item.id, quantity }));
    } else {
      dispatch(guestUpdateItem({ productId: item.product_id, quantity }));
    }
  };

  const handleRemove = (item) => {
    if (user) {
      dispatch(removeCartItemServer(item.id));
    } else {
      dispatch(guestRemoveItem(item.product_id));
    }
  };

  const handleClearCart = () => {
    if (window.confirm('Очистить корзину?')) {
      if (user) {
        dispatch(clearCartServer());
      } else {
        dispatch(guestClear());
      }
      toast.info('Корзина очищена');
    }
  };

  if (authLoading || isLoading) return <div className="text-center py-8">Загрузка корзины...</div>;
  if (error) return <div className="text-red-600 text-center py-8">Ошибка: {error}</div>;

  if (items.length === 0) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold mb-4">Корзина пуста</h1>
        <p className="mb-6">Добавьте товары из каталога</p>
        <Link to="/catalog" className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">
          Перейти в каталог
        </Link>
      </div>
    );
  }

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Корзина</h1>
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="lg:w-2/3">
          {items.map(item => (
            <CartItem
              key={user ? item.id : item.product_id}
              item={item}
              onUpdateQuantity={(qty) => handleUpdateQuantity(item, qty)}
              onRemove={() => handleRemove(item)}
            />
          ))}
          <button
            onClick={handleClearCart}
            className="mt-4 text-red-600 hover:text-red-800"
          >
            Очистить корзину
          </button>
        </div>
        <div className="lg:w-1/3">
          <div className="bg-gray-50 p-6 rounded-lg">
            <h2 className="text-xl font-semibold mb-4">Итого</h2>
            <div className="flex justify-between mb-2">
              <span>Товары ({items.length})</span>
              <span>{total} ₽</span>
            </div>
            <div className="border-t pt-4 mt-4">
              <div className="flex justify-between font-bold text-lg">
                <span>Общая сумма</span>
                <span>{total} ₽</span>
              </div>
            </div>
            <button
              onClick={() => navigate(user ? '/checkout' : '/login')}
              className="w-full bg-green-600 text-white py-3 rounded-lg mt-6 hover:bg-green-700"
            >
              {user ? 'Оформить заказ' : 'Войдите для оформления'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;