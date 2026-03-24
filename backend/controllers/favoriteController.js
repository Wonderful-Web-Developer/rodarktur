const favoriteModel = require('../models/favoriteModel');

exports.getFavorites = async (req, res) => {
  try {
    const favorites = await favoriteModel.getFavorites(req.user.id);
    res.json(favorites);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.addFavorite = async (req, res) => {
  try {
    const { productId } = req.body;
    const favorite = await favoriteModel.addFavorite(req.user.id, productId);
    res.status(201).json(favorite);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.removeFavorite = async (req, res) => {
  try {
    const result = await favoriteModel.removeFavorite(req.user.id, req.params.productId);
    if (!result) {
      return res.status(404).json({ message: 'Favorite not found' });
    }
    res.json({ message: 'Removed from favorites' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};