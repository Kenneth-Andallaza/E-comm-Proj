import express from 'express';
import { body } from 'express-validator';
import { authorize, protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();
router.use(protect, authorize('customer'));

async function findCart(userId) {
  return Cart.findOneAndUpdate({ user: userId }, { $setOnInsert: { user: userId, items: [] } }, { new: true, upsert: true })
    .populate('items.product');
}

router.get('/', asyncHandler(async (req, res) => res.json({ cart: await findCart(req.user._id) })));

router.post(
  '/items',
  [body('productId').notEmpty().withMessage('Product is required.'), body('quantity').optional().isInt({ min: 1 })],
  validate,
  asyncHandler(async (req, res) => {
    const product = await Product.findById(req.body.productId);
    if (!product || product.status !== 'active') return res.status(404).json({ message: 'Product not found.' });

    const cart = await Cart.findOneAndUpdate({ user: req.user._id }, { $setOnInsert: { user: req.user._id } }, { new: true, upsert: true });
    const item = cart.items.find((cartItem) => cartItem.product.toString() === product._id.toString());
    if (item) item.quantity += Number(req.body.quantity || 1);
    else cart.items.push({ product: product._id, quantity: Number(req.body.quantity || 1) });
    await cart.save();

    res.status(201).json({ cart: await findCart(req.user._id) });
  })
);

router.put(
  '/items/:productId',
  [body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1.')],
  validate,
  asyncHandler(async (req, res) => {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: 'Cart not found.' });

    const item = cart.items.find((cartItem) => cartItem.product.toString() === req.params.productId);
    if (!item) return res.status(404).json({ message: 'Item not found.' });
    item.quantity = req.body.quantity;
    await cart.save();
    res.json({ cart: await findCart(req.user._id) });
  })
);

router.delete('/items/:productId', asyncHandler(async (req, res) => {
  await Cart.updateOne({ user: req.user._id }, { $pull: { items: { product: req.params.productId } } });
  res.json({ cart: await findCart(req.user._id) });
}));

router.delete('/', asyncHandler(async (req, res) => {
  await Cart.updateOne({ user: req.user._id }, { $set: { items: [] } });
  res.json({ cart: await findCart(req.user._id) });
}));

export default router;

