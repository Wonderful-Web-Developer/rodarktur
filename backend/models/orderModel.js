const db = require('../config/db');

const createOrder = async (userId, orderData) => {
  const { delivery_method, delivery_address, payment_method, comment, items } = orderData;
  const client = await db.query('BEGIN');
  try {
    let total = 0;
    for (const item of items) {
      const product = await db.query('SELECT price FROM products WHERE id = $1', [item.product_id]);
      total += product.rows[0].price * item.quantity;
    }

    const orderQuery = `
      INSERT INTO orders (user_id, total, delivery_method, delivery_address, payment_method, comment, status, payment_status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id
    `;
    const orderValues = [userId, total, delivery_method, delivery_address, payment_method, comment, 'pending', 'pending'];
    const orderResult = await db.query(orderQuery, orderValues);
    const orderId = orderResult.rows[0].id;

    for (const item of items) {
      const product = await db.query('SELECT price FROM products WHERE id = $1', [item.product_id]);
      await db.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ($1, $2, $3, $4)',
        [orderId, item.product_id, item.quantity, product.rows[0].price]
      );
      await db.query('UPDATE products SET stock = stock - $1 WHERE id = $2', [item.quantity, item.product_id]);
    }

    await db.query('COMMIT');
    return orderId;
  } catch (err) {
    await db.query('ROLLBACK');
    throw err;
  }
};

const getOrdersByUser = async (userId) => {
  const query = 'SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC';
  const result = await db.query(query, [userId]);
  return result.rows;
};

const getOrderById = async (orderId, userId) => {
  const query = 'SELECT * FROM orders WHERE id = $1 AND user_id = $2';
  const result = await db.query(query, [orderId, userId]);
  return result.rows[0];
};

const getAllOrders = async () => {
  const query = 'SELECT * FROM orders ORDER BY created_at DESC';
  const result = await db.query(query);
  return result.rows;
};

const updateOrderStatus = async (orderId, status) => {
  const query = 'UPDATE orders SET status = $1 WHERE id = $2 RETURNING *';
  const result = await db.query(query, [status, orderId]);
  return result.rows[0];
};

module.exports = {
  createOrder,
  getOrdersByUser,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
};