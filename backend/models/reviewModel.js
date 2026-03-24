const db = require('../config/db');

const createReview = async (userId, productId, rating, comment) => {
  const orderCheck = await db.query(`
    SELECT oi.id FROM order_items oi
    JOIN orders o ON oi.order_id = o.id
    WHERE o.user_id = $1 AND oi.product_id = $2 AND o.status = 'delivered'
  `, [userId, productId]);
  if (orderCheck.rows.length === 0) {
    throw new Error('You can only review products you have purchased');
  }

  const query = `
    INSERT INTO reviews (user_id, product_id, rating, comment)
    VALUES ($1, $2, $3, $4)
    RETURNING *
  `;
  const values = [userId, productId, rating, comment];
  const result = await db.query(query, values);
  return result.rows[0];
};

const getReviewsByProduct = async (productId) => {
  const query = `
    SELECT r.*, u.first_name, u.last_name
    FROM reviews r
    JOIN users u ON r.user_id = u.id
    WHERE r.product_id = $1
    ORDER BY r.created_at DESC
  `;
  const result = await db.query(query, [productId]);
  return result.rows;
};

const updateReview = async (reviewId, userId, rating, comment) => {
  const query = `
    UPDATE reviews
    SET rating = $1, comment = $2, updated_at = NOW()
    WHERE id = $3 AND user_id = $4
    RETURNING *
  `;
  const values = [rating, comment, reviewId, userId];
  const result = await db.query(query, values);
  return result.rows[0];
};

const deleteReview = async (reviewId, userId) => {
  // Изменено: RETURNING * вместо RETURNING id
  const query = 'DELETE FROM reviews WHERE id = $1 AND user_id = $2 RETURNING *';
  const result = await db.query(query, [reviewId, userId]);
  return result.rows[0];
};

module.exports = {
  createReview,
  getReviewsByProduct,
  updateReview,
  deleteReview,
};