
const db = require('../config/db');

const getFavorites = async (userId) => {
  const query = `
    SELECT f.*, p.*
    FROM favorites f
    JOIN products p ON f.product_id = p.id
    WHERE f.user_id = $1
  `;
  const result = await db.query(query, [userId]);
  return result.rows;
};

const addFavorite = async (userId, productId) => {
  const query = 'INSERT INTO favorites (user_id, product_id) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING *';
  const result = await db.query(query, [userId, productId]);
  return result.rows[0];
};

const removeFavorite = async (userId, productId) => {
  const query = 'DELETE FROM favorites WHERE user_id = $1 AND product_id = $2 RETURNING *';
  const result = await db.query(query, [userId, productId]);
  return result.rows[0];
};

module.exports = { getFavorites, addFavorite, removeFavorite };