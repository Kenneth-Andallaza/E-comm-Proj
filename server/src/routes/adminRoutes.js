import express from 'express';
import { body } from 'express-validator';
import { authorize, protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();
router.use(protect, authorize('admin'));

router.get('/users', asyncHandler(async (_req, res) => {
  const users = await User.find().sort('role name');
  res.json({ users });
}));

router.put(
  '/users/:id',
  [
    body('role').optional().isIn(['customer', 'seller', 'admin']).withMessage('Invalid role.'),
    body('isActive').optional().isBoolean().withMessage('Active flag must be boolean.')
  ],
  validate,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    if (req.body.role) user.role = req.body.role;
    if (req.body.isActive !== undefined) user.isActive = req.body.isActive;
    if (req.body.name) user.name = req.body.name;
    await user.save();
    res.json({ user });
  })
);

router.delete('/users/:id', asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found.' });
  user.isActive = false;
  await user.save();
  res.json({ message: 'User disabled.' });
}));

export default router;

