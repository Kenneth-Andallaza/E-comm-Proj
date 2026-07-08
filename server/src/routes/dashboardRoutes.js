import express from 'express';
import { authorize, protect } from '../middleware/auth.js';
import Category from '../models/Category.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();
router.use(protect);

router.get('/admin', authorize('admin'), asyncHandler(async (_req, res) => {
  const [users, products, categories, orders] = await Promise.all([
    User.countDocuments(),
    Product.countDocuments({ status: 'active' }),
    Category.countDocuments(),
    Order.find()
  ]);

  const revenue = orders.reduce((sum, order) => sum + order.total, 0);
  const pendingOrders = orders.filter((order) => ['pending', 'paid', 'processing'].includes(order.status)).length;
  const lowStock = await Product.find({ inventory: { $lte: 8 }, status: 'active' }).populate('category', 'name').limit(10);
  const latestOrders = await Order.find().populate('customer', 'name email').sort('-createdAt').limit(6);

  res.json({
    stats: { users, products, categories, orders: orders.length, revenue, pendingOrders },
    lowStock,
    latestOrders
  });
}));

router.get('/seller', authorize('seller'), asyncHandler(async (req, res) => {
  const products = await Product.find({ seller: req.user._id, status: 'active' });
  const orders = await Order.find({ 'items.seller': req.user._id });
  const sellerRevenue = orders.reduce((sum, order) => {
    const itemRevenue = order.items
      .filter((item) => item.seller.toString() === req.user._id.toString())
      .reduce((itemSum, item) => itemSum + item.price * item.quantity, 0);
    return sum + itemRevenue;
  }, 0);
  const pendingShipments = orders.reduce(
    (sum, order) => sum + order.items.filter((item) => item.seller.toString() === req.user._id.toString() && item.shippingStatus !== 'delivered').length,
    0
  );

  res.json({
    stats: {
      products: products.length,
      inventoryUnits: products.reduce((sum, product) => sum + product.inventory, 0),
      revenue: sellerRevenue,
      pendingShipments
    },
    lowStock: products.filter((product) => product.inventory <= 8).slice(0, 8),
    recentOrders: orders.slice(-6).reverse()
  });
}));

router.get('/reports/sales', authorize('admin'), asyncHandler(async (_req, res) => {
  const orders = await Order.find({ status: { $ne: 'cancelled' } }).sort('createdAt');
  const byStatus = await Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 }, revenue: { $sum: '$total' } } }]);
  const topProducts = await Product.find({ status: 'active' }).sort('-salesCount').limit(10).populate('category', 'name');

  res.json({
    totalRevenue: orders.reduce((sum, order) => sum + order.total, 0),
    totalOrders: orders.length,
    byStatus,
    topProducts,
    monthly: orders.reduce((acc, order) => {
      const key = order.createdAt.toISOString().slice(0, 7);
      acc[key] = (acc[key] || 0) + order.total;
      return acc;
    }, {})
  });
}));

router.get('/inventory', authorize('seller', 'admin'), asyncHandler(async (req, res) => {
  const filter = req.user.role === 'seller' ? { seller: req.user._id, status: 'active' } : { status: 'active' };
  const products = await Product.find(filter).populate('category', 'name').populate('seller', 'name email').sort('inventory');
  res.json({
    products,
    summary: {
      totalSkus: products.length,
      totalUnits: products.reduce((sum, product) => sum + product.inventory, 0),
      lowStock: products.filter((product) => product.inventory <= 8).length,
      outOfStock: products.filter((product) => product.inventory === 0).length
    }
  });
}));

export default router;

