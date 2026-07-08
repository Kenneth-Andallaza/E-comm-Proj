import express from 'express';
import { authorize, protect } from '../middleware/auth.js';
import Wishlist from '../models/Wishlist.js';
import Product from '../models/Product.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();
router.use(protect, authorize('customer'));

async function findWishlist(userId) {
  return Wishlist.findOneAndUpdate(
    { user: userId },
    { $setOnInsert: { user: userId, products: [] } },
    { new: true, upsert: true }
  ).populate({ path: 'products', populate: { path: 'category', select: 'name slug' } });
}

router.get('/', asyncHandler(async (req, res) => res.json({ wishlist: await findWishlist(req.user._id) })));

router.post('/:productId', asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) return res.status(404).json({ message: 'Product not found.' });

  const wishlist = await Wishlist.findOneAndUpdate(
    { user: req.user._id },
    { $addToSet: { products: product._id }, $setOnInsert: { user: req.user._id } },
    { new: true, upsert: true }
  );
  await wishlist.populate('products');
  res.status(201).json({ wishlist });
}));

router.delete('/:productId', asyncHandler(async (req, res) => {
  await Wishlist.updateOne({ user: req.user._id }, { $pull: { products: req.params.productId } });
  res.json({ wishlist: await findWishlist(req.user._id) });
}));

export default router;

