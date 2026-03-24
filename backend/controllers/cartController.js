const cartModel = require('../models/cartModel');

exports.getCart = async (req, res) => {
  try {
    const items = await cartModel.getCartItems(req.user.id);
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    const item = await cartModel.addItemToCart(req.user.id, productId, quantity);
    res.status(201).json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateCartItem = async (req, res) => {
  try {
    const { quantity } = req.body;
    const item = await cartModel.updateCartItem(req.user.id, req.params.itemId, quantity);
    if (item) {
      res.json(item);
    } else {
      res.json({ message: 'Item removed' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.removeCartItem = async (req, res) => {
  try {
    await cartModel.removeCartItem(req.user.id, req.params.itemId);
    res.json({ message: 'Item removed' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.clearCart = async (req, res) => {
  try {
    await cartModel.clearCart(req.user.id);
    res.json({ message: 'Cart cleared' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};