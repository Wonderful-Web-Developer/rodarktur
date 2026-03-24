const db = require('../config/db');

const getOrCreateCart = async (userId) => {
  let cart = await db.query('SELECT * FROM carts WHERE user_id = $1', [userId]);
  if (cart.rows.length === 0) {
    cart = await db.query('INSERT INTO carts (user_id) VALUES ($1) RETURNING *', [userId]);
  } else {
    cart = cart.rows[0];
  }
  return cart;
};

const getCartItems = async (userId) => {
  const cart = await getOrCreateCart(userId);
  const query = `
    SELECT ci.*, p.name, p.price, p.images, p.stock
    FROM cart_items ci
    JOIN products p ON ci.product_id = p.id
    WHERE ci.cart_id = $1
  `;
  const result = await db.query(query, [cart.id]);
  return result.rows;
};

const addItemToCart = async (userId, productId, quantity) => {
  const cart = await getOrCreateCart(userId);
  const existing = await db.query('SELECT * FROM cart_items WHERE cart_id = $1 AND product_id = $2', [cart.id, productId]);
  if (existing.rows.length > 0) {
    const newQuantity = existing.rows[0].quantity + quantity;
    const update = await db.query(
      'UPDATE cart_items SET quantity = $1 WHERE id = $2 RETURNING *',
      [newQuantity, existing.rows[0].id]
    );
    return update.rows[0];
  } else {
    const insert = await db.query(
      'INSERT INTO cart_items (cart_id, product_id, quantity) VALUES ($1, $2, $3) RETURNING *',
      [cart.id, productId, quantity]
    );
    return insert.rows[0];
  }
};

const updateCartItem = async (userId, itemId, quantity) => {
  const cart = await getOrCreateCart(userId);
  const item = await db.query('SELECT * FROM cart_items WHERE id = $1 AND cart_id = $2', [itemId, cart.id]);
  if (item.rows.length === 0) throw new Error('Item not found');
  if (quantity <= 0) {
    await db.query('DELETE FROM cart_items WHERE id = $1', [itemId]);
    return null;
  } else {
    const updated = await db.query('UPDATE cart_items SET quantity = $1 WHERE id = $2 RETURNING *', [quantity, itemId]);
    return updated.rows[0];
  }
};

const removeCartItem = async (userId, itemId) => {
  const cart = await getOrCreateCart(userId);
  const result = await db.query('DELETE FROM cart_items WHERE id = $1 AND cart_id = $2 RETURNING id', [itemId, cart.id]);
  return result.rows[0];
};

const clearCart = async (userId) => {
  const cart = await getOrCreateCart(userId);
  await db.query('DELETE FROM cart_items WHERE cart_id = $1', [cart.id]);
};

module.exports = {
  getCartItems,
  addItemToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};