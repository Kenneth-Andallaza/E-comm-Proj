import express from 'express';
import { body } from 'express-validator';
import { authorize, protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { slugify } from '../utils/format.js';

const router = express.Router();

const productValidation = [
  body('name').trim().notEmpty().withMessage('Product name is required.'),
  body('description').trim().notEmpty().withMessage('Description is required.'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number.'),
  body('category').notEmpty().withMessage('Category is required.'),
  body('inventory').isInt({ min: 0 }).withMessage('Inventory cannot be negative.')
];

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { search, category, seller, featured, sort = '-createdAt' } = req.query;
    const filter = { status: 'active' };

    if (search) filter.$text = { $search: search };
    if (category) filter.category = category;
    if (seller) filter.seller = seller;
    if (featured === 'true') filter.featured = true;

    const products = await Product.find(filter)
      .populate('category', 'name slug')
      .populate('seller', 'name email')
      .sort(sort)
      .limit(Number(req.query.limit) || 60);

    res.json({ products });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id)
      .populate('category', 'name slug')
      .populate('seller', 'name email')
      .populate('reviews.user', 'name');
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    res.json({ product });
  })
);

router.post(
  '/',
  protect,
  authorize('seller', 'admin'),
  productValidation,
  validate,
  asyncHandler(async (req, res) => {
    const category = await Category.findById(req.body.category);
    if (!category) return res.status(404).json({ message: 'Category not found.' });

    const count = await Product.countDocuments({ name: req.body.name });
    const product = await Product.create({
      ...req.body,
      seller: req.user.role === 'seller' ? req.user._id : req.body.seller || req.user._id,
      slug: `${slugify(req.body.name)}-${count + 1}`,
      images: req.body.images?.length ? req.body.images : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80']
    });

    res.status(201).json({ product });
  })
);

router.put(
  '/:id',
  protect,
  authorize('seller', 'admin'),
  productValidation,
  validate,
  asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    if (req.user.role === 'seller' && product.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Sellers can only update their own products.' });
    }

    Object.assign(product, req.body);
    if (req.body.name) product.slug = `${slugify(req.body.name)}-${product._id.toString().slice(-6)}`;
    await product.save();
    res.json({ product });
  })
);

router.delete(
  '/:id',
  protect,
  authorize('seller', 'admin'),
  asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    if (req.user.role === 'seller' && product.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Sellers can only delete their own products.' });
    }

    product.status = 'archived';
    await product.save();
    res.json({ message: 'Product archived.' });
  })
);

router.post(
  '/:id/reviews',
  protect,
  authorize('customer'),
  [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5.'),
    body('comment').trim().notEmpty().withMessage('Comment is required.')
  ],
  validate,
  asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });

    const existingReview = product.reviews.find((review) => review.user.toString() === req.user._id.toString());
    if (existingReview) {
      existingReview.rating = req.body.rating;
      existingReview.comment = req.body.comment;
    } else {
      product.reviews.push({
        user: req.user._id,
        name: req.user.name,
        rating: req.body.rating,
        comment: req.body.comment
      });
    }
    product.recalculateRating();
    await product.save();

    res.status(201).json({ reviews: product.reviews, rating: product.rating, reviewCount: product.reviewCount });
  })
);

Product.collection.createIndex({ name: 'text', description: 'text', brand: 'text' }).catch(() => {});

export default router;

