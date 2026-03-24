import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { FaHeart, FaRegHeart, FaStar } from 'react-icons/fa';
import api from '../services/api';
import { addToCartServer, guestAddItem } from '../store/slices/cartSlice';
import { addToFavorites, removeFromFavorites } from '../store/slices/favoriteSlice';
import ReviewList from '../components/ReviewList';
import ReviewForm from '../components/ReviewForm';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const favoriteItems = useSelector((state) => state.favorites.items);
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [mainImage, setMainImage] = useState('');

  const isStaff = user && (user.role === 'admin' || user.role === 'manager');

  useEffect(() => {
    fetchProduct();
    fetchReviews();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const res = await api.get(`/products/${id}`);
      setProduct(res.data);
      if (res.data.images && res.data.images.length > 0) {
        setMainImage(res.data.images[0]);
      }
    } catch (err) {
      console.error(err);
      toast.error('Ошибка загрузки товара');
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const res = await api.get(`/reviews/product/${id}`);
      setReviews(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (favoriteItems.length > 0 && product) {
      const fav = favoriteItems.find(item => item.product_id === product.id);
      setIsFavorite(!!fav);
    }
  }, [favoriteItems, product]);

  const handleAddToCart = async () => {
    if (!user) {
      dispatch(guestAddItem({ productId: product.id, quantity, product }));
      toast.success('Товар добавлен в корзину');
      return;
    }
    try {
      await dispatch(addToCartServer({ productId: product.id, quantity })).unwrap();
      toast.success('Товар добавлен в корзину');
    } catch (err) {
      toast.error('Ошибка при добавлении');
    }
  };

  const handleFavoriteClick = async () => {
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

  const handleReviewAdded = (newReview) => {
    setReviews([newReview, ...reviews]);
    fetchProduct();
  };

  if (loading) return <div className="text-center py-8">Загрузка...</div>;
  if (!product) return <div className="text-center py-8">Товар не найден</div>;

  const userReview = user ? reviews.find(r => r.user_id === user.id) : null;
  const images = product.images || [];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Левая колонка с изображениями */}
        <div className="md:w-1/2">
          <div className="w-full aspect-square mb-4 bg-gray-100 flex items-center justify-center rounded-lg">
            <img
              src={mainImage || '/placeholder.jpg'}
              alt={product.name}
              className="max-w-full max-h-full object-contain"
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-2">
              {images.map((img, index) => (
                <button
                  key={index}
                  onClick={() => setMainImage(img)}
                  className={`flex-shrink-0 border-2 rounded-lg overflow-hidden ${
                    mainImage === img ? 'border-blue-600' : 'border-transparent'
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} - ${index + 1}`}
                    className="w-16 h-16 object-contain bg-gray-100"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Правая колонка с информацией */}
        <div className="md:w-1/2">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl md:text-3xl font-bold">{product.name}</h1>
            {user && !isStaff && (
              <button
                onClick={handleFavoriteClick}
                className="text-2xl focus:outline-none"
              >
                {isFavorite ? <FaHeart className="text-red-600" /> : <FaRegHeart className="text-gray-600" />}
              </button>
            )}
          </div>
          <p className="text-gray-600 mb-4">{product.description}</p>
          <div className="flex items-center mb-2">
            <div className="text-2xl font-bold text-blue-600 mr-4">{product.price} ₽</div>
            {product.old_price && (
              <div className="line-through text-gray-500">{product.old_price} ₽</div>
            )}
          </div>
          <div className="flex items-center mb-4">
            <div className="flex mr-2">
              {[...Array(5)].map((_, i) => (
                <FaStar key={i} className={i < Math.round(product.rating) ? 'text-yellow-400' : 'text-gray-300'} />
              ))}
            </div>
            <span className="text-gray-600">({reviews.length} отзывов)</span>
          </div>
          <div className="mb-4">В наличии: {product.stock}</div>

          {!isStaff && (
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-4">
              <input
                type="number"
                min="1"
                max={product.stock}
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                className="w-20 border rounded px-3 py-2 text-center"
              />
              <button
                onClick={handleAddToCart}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 w-full sm:w-auto"
              >
                В корзину
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Отзывы */}
      <div className="mt-8">
        <h2 className="text-2xl font-bold mb-4">Отзывы</h2>
        <ReviewList reviews={reviews} />

        {user && !isStaff ? (
          <div className="mt-6">
            {!userReview ? (
              <>
                <button
                  onClick={() => setShowReviewForm(!showReviewForm)}
                  className="text-blue-600 hover:underline mb-4"
                >
                  {showReviewForm ? 'Скрыть форму' : 'Написать отзыв'}
                </button>
                {showReviewForm && (
                  <ReviewForm productId={product.id} onReviewAdded={handleReviewAdded} />
                )}
              </>
            ) : (
              <p className="text-gray-500">Вы уже оставили отзыв на этот товар.</p>
            )}
          </div>
        ) : (
          !isStaff && (
            <p className="text-gray-500 mt-4">
              <button onClick={() => navigate('/login')} className="text-blue-600 hover:underline">
                Войдите
              </button>, чтобы оставить отзыв.
            </p>
          )
        )}
      </div>
    </div>
  );
};

export default ProductDetail;