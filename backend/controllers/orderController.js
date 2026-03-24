const orderModel = require('../models/orderModel');
const cartModel = require('../models/cartModel');
const db = require('../config/db');
const mailer = require('../utils/mailer');

exports.createOrder = async (req, res) => {
  const client = await db.query('BEGIN');
  try {
    const { delivery_method, delivery_address, payment_method, comment } = req.body;
    const cartItems = await cartModel.getCartItems(req.user.id);
    if (cartItems.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    const items = cartItems.map(item => ({
      product_id: item.product_id,
      quantity: item.quantity,
    }));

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
    const orderValues = [req.user.id, total, delivery_method, delivery_address, payment_method, comment, 'pending', 'pending'];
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

    await cartModel.clearCart(req.user.id);

    await db.query('COMMIT');

    // Получаем информацию для писем
    const orderDetails = await db.query(`
      SELECT o.*, u.email, u.first_name, u.last_name
      FROM orders o
      JOIN users u ON o.user_id = u.id
      WHERE o.id = $1
    `, [orderId]);

    const itemsDetails = await db.query(`
      SELECT oi.*, p.name
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = $1
    `, [orderId]);

    const order = orderDetails.rows[0];
    order.items = itemsDetails.rows;

    mailer.sendOrderConfirmation(order, order.email).catch(console.error);
    mailer.sendOrderNotificationToAdmin(order, order.email).catch(console.error);

    res.status(201).json({ orderId });
  } catch (err) {
    await db.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const orders = await orderModel.getOrdersByUser(req.user.id);
    res.json(orders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const order = await orderModel.getOrderById(req.params.id, req.user.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const orders = await orderModel.getAllOrders();
    res.json(orders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await orderModel.updateOrderStatus(req.params.id, status);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getOrderDetailsForAdmin = async (req, res) => {
  try {
    const orderId = req.params.id;
    const orderQuery = `
      SELECT o.*, u.email, u.first_name, u.last_name, u.phone
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      WHERE o.id = $1
    `;
    const orderResult = await db.query(orderQuery, [orderId]);
    if (orderResult.rows.length === 0) {
      return res.status(404).json({ message: 'Order not found' });
    }
    const order = orderResult.rows[0];

    const itemsQuery = `
      SELECT oi.*, p.name, p.images
      FROM order_items oi
      LEFT JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = $1
    `;
    const itemsResult = await db.query(itemsQuery, [orderId]);
    order.items = itemsResult.rows;

    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};