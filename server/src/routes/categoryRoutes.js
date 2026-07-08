import express from 'express';
import { body } from 'express-validator';
import { authorize, protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import Category from '../models/Category.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { slugify } from '../utils/format.js';

const router = express.Router();

router.get('/', asyncHandler(async (_req, res) => res.json({ categories: await Category.find().sort('name') })));

router.post(
  '/',
  protect,
  authorize('admin'),
  [body('name').trim().notEmpty().withMessage('Category name is required.')],
  validate,
  asyncHandler(async (req, res) => {
    const category = await Category.create({
      name: req.body.name,
      slug: slugify(req.body.name),
      description: req.body.description,
      image: req.body.image
    });
    res.status(201).json({ category });
  })
);

router.put(
  '/:id',
  protect,
  authorize('admin'),
  [body('name').trim().notEmpty().withMessage('Category name is required.')],
  validate,
  asyncHandler(async (req, res) => {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found.' });

    category.name = req.body.name;
    category.slug = slugify(req.body.name);
    category.description = req.body.description;
    category.image = req.body.image;
    await category.save();
    res.json({ category });
  })
);

router.delete(
  '/:id',
  protect,
  authorize('admin'),
  asyncHandler(async (req, res) => {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found.' });
    res.json({ message: 'Category deleted.' });
  })
);

export default router;

