import { Router } from 'express';
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { notifyTelegramAdminOnce } from '../services/telegramNotifications.js';

const router = Router();

router.post('/', protect, async (req, res, next) => {
  try {
    const { items, address, phone } = req.body;
    if (!Array.isArray(items) || items.length < 1 || items.length > 30 ||
      typeof address !== 'string' || address.trim().length < 5 || address.length > 300 ||
      typeof phone !== 'string' || phone.trim().length < 5 || phone.length > 30) {
      return res.status(400).json({ message: 'Add items, a full delivery address, and a valid phone number.' });
    }

    const normalized = [];
    for (const item of items) {
      if (!item || !mongoose.isValidObjectId(item.productId) ||
        !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 50) {
        return res.status(400).json({ message: 'One or more order items are invalid.' });
      }
      const extraIds = item.extraIds === undefined ? [] : item.extraIds;
      if (!Array.isArray(extraIds) || extraIds.length > 12 ||
        extraIds.some((id) => !mongoose.isValidObjectId(id)) ||
        new Set(extraIds.map(String)).size !== extraIds.length) {
        return res.status(400).json({ message: 'One or more ingredient choices are invalid.' });
      }
      normalized.push({
        productId: String(item.productId),
        quantity: item.quantity,
        extraIds: extraIds.map(String)
      });
    }

    const productIds = [...new Set(normalized.map((item) => item.productId))];
    const products = await Product.find({ _id: { $in: productIds }, available: true });
    if (products.length !== productIds.length) {
      return res.status(400).json({ message: 'A selected dish is no longer available.' });
    }

    const productMap = new Map(products.map((product) => [String(product._id), product]));
    const orderItems = [];
    for (const item of normalized) {
      const product = productMap.get(item.productId);
      const selectedExtras = [];
      for (const extraId of item.extraIds) {
        const extra = product.extras.find((option) => String(option._id) === extraId && option.available);
        if (!extra) return res.status(400).json({ message: 'An ingredient choice is no longer available.' });
        selectedExtras.push({
          extraId: extra._id,
          group: extra.group,
          name: extra.name,
          unitPrice: extra.price
        });
      }
      orderItems.push({
        product: product._id,
        name: product.name,
        quantity: item.quantity,
        unitPrice: product.price,
        selectedExtras
      });
    }

    const total = orderItems.reduce((sum, item) => {
      const extrasTotal = item.selectedExtras.reduce((extraSum, extra) => extraSum + extra.unitPrice, 0);
      return sum + (item.unitPrice + extrasTotal) * item.quantity;
    }, 0);

    const order = await Order.create({
      orderNumber: 'FD-' + Date.now().toString().slice(-8) + '-' + Math.random().toString(36).slice(2, 5).toUpperCase(),
      user: req.user._id,
      customerName: req.user.name,
      items: orderItems,
      total,
      address: address.trim(),
      phone: phone.trim()
    });
    await notifyTelegramAdminOnce(order);
    res.status(201).json({ order });
  } catch (error) {
    next(error);
  }
});

router.get('/mine', protect, async (req, res, next) => {
  try {
    res.json({ orders: await Order.find({ user: req.user._id }).sort({ createdAt: -1 }) });
  } catch (error) {
    next(error);
  }
});

router.get('/', protect, adminOnly, async (_req, res, next) => {
  try {
    res.json({ orders: await Order.find().populate('user', 'name email phone').sort({ createdAt: -1 }) });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/status', protect, adminOnly, async (req, res, next) => {
  try {
    const allowed = ['pending', 'confirmed', 'preparing', 'on_the_way', 'delivered', 'cancelled'];
    if (!allowed.includes(req.body.status)) return res.status(400).json({ message: 'Invalid order status.' });
    const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true });
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    res.json({ order });
  } catch (error) {
    next(error);
  }
});

export default router;