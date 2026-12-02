const express = require('express');
const Order = require('../models/Order');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// @route  POST /api/orders  (logged-in customer places an order)
router.post('/', protect, async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod, itemsTotal, shippingFee, total } = req.body;

    if (!items || !items.length) {
      return res.status(400).json({ message: 'Your cart is empty' });
    }

    const order = await Order.create({
      user: req.user.id,
      items,
      shippingAddress,
      paymentMethod,
      itemsTotal,
      shippingFee,
      total,
    });

    res.status(201).json({ order });
  } catch (err) {
    res.status(400).json({ message: 'Could not place order', error: err.message });
  }
});

// @route  GET /api/orders/mine  (logged-in customer's own orders)
router.get('/mine', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: 'Could not load orders', error: err.message });
  }
});

// @route  GET /api/orders  (admin: all orders)
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: 'Could not load orders', error: err.message });
  }
});

// @route  PUT /api/orders/:id/status  (admin: update order status)
router.put('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ order });
  } catch (err) {
    res.status(400).json({ message: 'Could not update order', error: err.message });
  }
});

module.exports = router;
