import express from 'express';
import { body } from 'express-validator';
import { authorize, protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import Cart from '../models/Cart.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { currency } from '../utils/format.js';

const router = express.Router();
router.use(protect);

const populateOrder = (query) =>
  query
    .populate('customer', 'name email')
    .populate('items.product', 'name images category')
    .populate('items.seller', 'name email');

router.post(
  '/checkout',
  authorize('customer'),
  [
    body('shippingAddress.street').trim().notEmpty().withMessage('Street is required.'),
    body('shippingAddress.city').trim().notEmpty().withMessage('City is required.'),
    body('shippingAddress.state').trim().notEmpty().withMessage('State is required.'),
    body('shippingAddress.postalCode').trim().notEmpty().withMessage('Postal code is required.')
  ],
  validate,
  asyncHandler(async (req, res) => {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart || cart.items.length === 0) return res.status(400).json({ message: 'Cart is empty.' });

    const orderItems = [];
    for (const item of cart.items) {
      const product = item.product;
      if (!product || product.status !== 'active') return res.status(400).json({ message: 'A product in your cart is unavailable.' });
      if (product.inventory < item.quantity) return res.status(400).json({ message: `${product.name} does not have enough inventory.` });

      product.inventory -= item.quantity;
      product.salesCount += item.quantity;
      await product.save();

      orderItems.push({
        product: product._id,
        seller: product.seller,
        name: product.name,
        image: product.images?.[0],
        price: product.price,
        quantity: item.quantity
      });
    }

    const subtotal = currency(orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0));
    const shipping = subtotal > 100 ? 0 : 8.99;
    const tax = currency(subtotal * 0.0825);
    const total = currency(subtotal + tax + shipping);

    const order = await Order.create({
      customer: req.user._id,
      items: orderItems,
      shippingAddress: { country: 'United States', ...req.body.shippingAddress },
      subtotal,
      shipping,
      tax,
      total,
      status: 'paid',
      paidAt: new Date()
    });

    cart.items = [];
    await cart.save();

    res.status(201).json({ order: await populateOrder(Order.findById(order._id)) });
  })
);

router.get('/my', authorize('customer'), asyncHandler(async (req, res) => {
  const orders = await populateOrder(Order.find({ customer: req.user._id }).sort('-createdAt'));
  res.json({ orders });
}));

router.get('/seller', authorize('seller'), asyncHandler(async (req, res) => {
  const orders = await populateOrder(Order.find({ 'items.seller': req.user._id }).sort('-createdAt'));
  const sellerOrders = orders.map((order) => ({
    ...order.toObject(),
    items: order.items.filter((item) => item.seller._id.toString() === req.user._id.toString())
  }));
  res.json({ orders: sellerOrders });
}));

router.get('/', authorize('admin'), asyncHandler(async (_req, res) => {
  const orders = await populateOrder(Order.find().sort('-createdAt'));
  res.json({ orders });
}));

router.put(
  '/:id/status',
  authorize('seller', 'admin'),
  [
    body('status').optional().isIn(['pending', 'paid', 'processing', 'shipped', 'completed', 'cancelled']),
    body('shippingStatus').optional().isIn(['processing', 'packed', 'shipped', 'delivered', 'cancelled']),
    body('productId').optional().notEmpty()
  ],
  validate,
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found.' });

    if (req.user.role === 'admin' && req.body.status) {
      order.status = req.body.status;
      if (req.body.status === 'completed') order.deliveredAt = new Date();
    }

    if (req.body.shippingStatus) {
      const items = req.user.role === 'seller'
        ? order.items.filter((item) => item.seller.toString() === req.user._id.toString())
        : order.items.filter((item) => !req.body.productId || item.product.toString() === req.body.productId);
      if (!items.length) return res.status(403).json({ message: 'No matching order items to update.' });
      items.forEach((item) => {
        item.shippingStatus = req.body.shippingStatus;
      });
    }

    await order.save();
    res.json({ order: await populateOrder(Order.findById(order._id)) });
  })
);

export default router;

