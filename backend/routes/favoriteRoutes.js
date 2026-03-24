const express = require('express');
const favoriteController = require('../controllers/favoriteController');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth);

router.get('/', favoriteController.getFavorites);
router.post('/', favoriteController.addFavorite);
router.delete('/:productId', favoriteController.removeFavorite);

module.exports = router;