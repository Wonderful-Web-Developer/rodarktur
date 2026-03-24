const express = require('express');
const orderController = require('../controllers/orderController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin'); // staff (admin или manager)
const adminOnly = require('../middleware/adminOnly');

const router = express.Router();

router.use(auth);

router.post('/', orderController.createOrder);
router.get('/', orderController.getMyOrders);
router.get('/:id', orderController.getOrderById);

router.get('/admin/all', admin, orderController.getAllOrders);
router.get('/admin/:id', admin, orderController.getOrderDetailsForAdmin);
router.put('/admin/:id/status', adminOnly, orderController.updateOrderStatus);

module.exports = router;