import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User, Product } from './models.js';

await mongoose.connect(process.env.MONGO_URI);
await Product.deleteMany();
const data = [
  ['Wireless Mouse', 'Electronics', 599], ['Mechanical Keyboard', 'Electronics', 2499], ['Bluetooth Speaker', 'Electronics', 1799],
  ['USB-C Charger', 'Electronics', 899], ['Cotton T-Shirt', 'Fashion', 399], ['Denim Jacket', 'Fashion', 1999],
  ['Running Shoes', 'Fashion', 2299], ['JavaScript Guide', 'Books', 650], ['Data Structures Book', 'Books', 550],
  ['Water Bottle', 'Home', 299], ['Desk Lamp', 'Home', 749], ['Coffee Mug', 'Home', 249],
];
await Product.insertMany(data.map(([name, category, price]) => ({ name, category, price, stock: 20, description: `Good quality ${name.toLowerCase()}` })));
await User.updateOne({ email: 'admin@shop.com' },
  { name: 'Admin', password: await bcrypt.hash('admin123', 10), role: 'admin' }, { upsert: true });
console.log('Seeded products. Admin login: admin@shop.com / admin123');
await mongoose.disconnect();
