import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, Product, Order, STATUSES } from './models.js';

const app = express();
app.use(cors(), express.json());

// Express 4 does not catch async errors by itself
const h = (fn) => (req, res, next) => fn(req, res, next).catch(next);
const fail = (res, code, message) => res.status(code).json({ message });
const session = (u) => ({
  token: jwt.sign({ id: u._id, role: u.role }, process.env.JWT_SECRET, { expiresIn: '7d' }),
  user: { name: u.name, email: u.email, role: u.role },
});
const auth = (req, res, next) => {
  try {
    req.user = jwt.verify(req.headers.authorization?.split(' ')[1], process.env.JWT_SECRET);
    next();
  } catch { fail(res, 401, 'Please log in again'); }
};
const admin = (req, res, next) => (req.user.role === 'admin' ? next() : fail(res, 403, 'Admin only'));

app.post('/api/auth/register', h(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password || password.length < 6) return fail(res, 400, 'Name, email and 6+ character password required');
  if (await User.findOne({ email: String(email).toLowerCase() })) return fail(res, 409, 'Email already registered');
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  res.status(201).json(session(user));
}));
app.post('/api/auth/login', h(async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email).toLowerCase() });
  if (!user || !(await bcrypt.compare(String(req.body.password), user.password))) return fail(res, 401, 'Wrong email or password');
  res.json(session(user));
}));

app.get('/api/products', h(async (req, res) => {
  const { search = '', category = '', sort = 'new' } = req.query;
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = 8;
  const q = {};
  if (search) q.name = { $regex: String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (category) q.category = String(category);
  const order = { new: { createdAt: -1 }, low: { price: 1 }, high: { price: -1 } }[sort] || { createdAt: -1 };
  const [products, count, categories] = await Promise.all([
    Product.find(q).sort({ ...order, _id: 1 }).skip((page - 1) * limit).limit(limit),
    Product.countDocuments(q),
    Product.distinct('category'),
  ]);
  res.json({ products, categories, pages: Math.ceil(count / limit) || 1 });
}));
app.post('/api/products', auth, admin, h(async (req, res) => res.status(201).json(await Product.create(req.body))));
app.put('/api/products/:id', auth, admin, h(async (req, res) =>
  res.json(await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }))));
app.delete('/api/products/:id', auth, admin, h(async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
}));

// Prices and stock are always taken from the database, never from the browser
app.post('/api/orders', auth, h(async (req, res) => {
  const { items, address } = req.body;
  if (!Array.isArray(items) || !items.length || !address?.trim()) return fail(res, 400, 'Cart and address required');
  const taken = [];
  const restore = () => Promise.all(taken.map((t) => Product.updateOne({ _id: t.product }, { $inc: { stock: t.qty } })));
  try {
    for (const i of items) {
      const qty = Number(i.qty);
      const p = Number.isInteger(qty) && qty > 0 &&
        (await Product.findOneAndUpdate({ _id: i.id, stock: { $gte: qty } }, { $inc: { stock: -qty } }));
      if (!p) { await restore(); return fail(res, 400, 'An item is out of stock or invalid'); }
      taken.push({ product: p._id, name: p.name, price: p.price, qty });
    }
    const total = taken.reduce((s, t) => s + t.price * t.qty, 0);
    res.status(201).json(await Order.create({ user: req.user.id, items: taken, address, total }));
  } catch (e) { await restore(); throw e; }
}));
app.get('/api/orders/mine', auth, h(async (req, res) => res.json(await Order.find({ user: req.user.id }).sort({ createdAt: -1 }))));
app.get('/api/orders', auth, admin, h(async (req, res) =>
  res.json(await Order.find().populate('user', 'name email').sort({ createdAt: -1 }))));
app.put('/api/orders/:id', auth, admin, h(async (req, res) => {
  if (!STATUSES.includes(req.body.status)) return fail(res, 400, 'Invalid status');
  res.json(await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true }));
}));

app.use((err, req, res, next) => {
  console.error(err.message);
  fail(res, ['ValidationError', 'CastError'].includes(err.name) ? 400 : 500, err.message);
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(process.env.PORT, () => console.log(`API on http://localhost:${process.env.PORT}`)))
  .catch((e) => { console.error('MongoDB connection failed:', e.message); process.exit(1); });
