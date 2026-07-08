import express from 'express';
import { body } from 'express-validator';
import { protect, signToken } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  avatar: user.avatar,
  address: user.address
});

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required.'),
    body('email').isEmail().normalizeEmail().withMessage('A valid email is required.'),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters.')
      .matches(/[A-Z]/)
      .withMessage('Password must include an uppercase letter.')
      .matches(/[0-9]/)
      .withMessage('Password must include a number.')
  ],
  validate,
  asyncHandler(async (req, res) => {
    const existingUser = await User.findOne({ email: req.body.email });
    if (existingUser) return res.status(409).json({ message: 'Email is already registered.' });

    const user = await User.create({
      name: req.body.name,
      email: req.body.email,
      password: req.body.password,
      role: 'customer'
    });

    res.status(201).json({ token: signToken(user), user: publicUser(user) });
  })
);

router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail().withMessage('A valid email is required.'),
    body('password').notEmpty().withMessage('Password is required.')
  ],
  validate,
  asyncHandler(async (req, res) => {
    const user = await User.findOne({ email: req.body.email }).select('+password');
    if (!user || !(await user.comparePassword(req.body.password))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    if (!user.isActive) return res.status(403).json({ message: 'This account has been disabled.' });

    res.json({ token: signToken(user), user: publicUser(user) });
  })
);

router.get('/me', protect, asyncHandler(async (req, res) => res.json({ user: publicUser(req.user) })));

router.put(
  '/profile',
  protect,
  [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty.'),
    body('phone').optional().trim(),
    body('address').optional().isObject().withMessage('Address must be an object.')
  ],
  validate,
  asyncHandler(async (req, res) => {
    const updates = ['name', 'phone', 'avatar', 'address'];
    updates.forEach((field) => {
      if (req.body[field] !== undefined) req.user[field] = req.body[field];
    });
    await req.user.save();
    res.json({ user: publicUser(req.user) });
  })
);

export default router;

