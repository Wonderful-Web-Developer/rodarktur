const reviewModel = require('../models/reviewModel');
const db = require('../config/db'); // для дополнительных запросов

// Вспомогательная функция для обновления рейтинга товара
const updateProductRating = async (productId) => {
  await db.query(`
    UPDATE products 
    SET rating = (SELECT COALESCE(AVG(rating), 0) FROM reviews WHERE product_id = $1)
    WHERE id = $1
  `, [productId]);
};

exports.createReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const review = await reviewModel.createReview(req.user.id, req.params.productId, rating, comment);
    // Пересчитываем рейтинг товара
    await updateProductRating(req.params.productId);
    res.status(201).json(review);
  } catch (err) {
    if (err.message === 'You can only review products you have purchased') {
      return res.status(403).json({ message: err.message });
    }
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getProductReviews = async (req, res) => {
  try {
    const reviews = await reviewModel.getReviewsByProduct(req.params.productId);
    res.json(reviews);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const review = await reviewModel.updateReview(req.params.id, req.user.id, rating, comment);
    if (!review) {
      return res.status(404).json({ message: 'Review not found or not yours' });
    }
    // Пересчитываем рейтинг товара
    await updateProductRating(review.product_id);
    res.json(review);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteReview = async (req, res) => {
  try {
    const deleted = await reviewModel.deleteReview(req.params.id, req.user.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Review not found or not yours' });
    }
    // Пересчитываем рейтинг товара
    await updateProductRating(deleted.product_id);
    res.json({ message: 'Review deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};