import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FaHeart, FaRegHeart, FaShoppingCart } from 'react-icons/fa';
import { addToFavorites, removeFromFavorites } from '../store/slices/favoriteSlice';
import { addToCartServer, guestAddItem } from '../store/slices/cartSlice';
import { toast } from 'react-toastify';

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const favoriteItems = useSelector((state) => state.favorites.items);
  const [isFavorite, setIsFavorite] = useState(false);

  const isStaff = user && (user.role === 'admin' || user.role === 'manager');

  useEffect(() => {
    const fav = favoriteItems.find(item => item.product_id === product.id);
    setIsFavorite(!!fav);
  }, [favoriteItems, product.id]);

  const image = product.images && product.images.length > 0 ? product.images[0] : '/placeholder.jpg';

  const handleFavoriteClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.info('Войдите, чтобы добавить в избранное');
      return;
    }
    try {
      if (isFavorite) {
        await dispatch(removeFromFavorites(product.id)).unwrap();
        toast.success('Удалено из избранного');
      } else {
        await dispatch(addToFavorites(product.id)).unwrap();
        toast.success('Добавлено в избранное');
      }
    } catch (err) {
      toast.error('Ошибка');
    }
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (user) {
      dispatch(addToCartServer({ productId: product.id, quantity: 1 }));
    } else {
      dispatch(guestAddItem({ productId: product.id, quantity: 1, product }));
    }
    toast.success('Товар добавлен в корзину');
  };

  const oldPrice = parseFloat(product.old_price);
  const currentPrice = parseFloat(product.price);
  const discountPercent = (oldPrice > 0 && oldPrice > currentPrice)
    ? Math.round(((oldPrice - currentPrice) / oldPrice) * 100)
    : 0;

  return (
    <div className="border rounded-lg overflow-hidden shadow hover:shadow-lg transition relative">
      <Link to={`/product/${product.id}`}>
        <img src={image} alt={product.name} className="w-full h-48 object-cover" />
      </Link>
      {discountPercent > 0 && (
        <div className="absolute top-2 left-2 bg-red-600 text-white text-sm font-bold px-2 py-1 rounded-full">
          -{discountPercent}%
        </div>
      )}
      {user && !isStaff && (
        <button
          onClick={handleFavoriteClick}
          className="absolute top-2 right-2 bg-white rounded-full p-2 shadow hover:bg-gray-100"
        >
          {isFavorite ? <FaHeart className="text-red-600" /> : <FaRegHeart className="text-gray-600" />}
        </button>
      )}
      <div className="p-4">
        <Link to={`/product/${product.id}`}>
          <h3 className="font-semibold text-lg mb-2">{product.name}</h3>
        </Link>
        <div className="flex justify-between items-center">
          <span className="text-xl font-bold text-blue-600">{product.price} ₽</span>
          {product.old_price && parseFloat(product.old_price) > parseFloat(product.price) && (
            <span className="text-sm line-through text-gray-500">{product.old_price} ₽</span>
          )}
        </div>
        <div className="mt-2 text-sm text-gray-600">
          {product.stock > 0 ? `В наличии: ${product.stock}` : 'Нет в наличии'}
        </div>
        {!isStaff && (
          <button
            onClick={handleAddToCart}
            className="mt-3 w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 flex items-center justify-center"
          >
            <FaShoppingCart className="mr-2" /> В корзину
          </button>
        )}
      </div>
    </div>
  );
};

export default ProductCard;