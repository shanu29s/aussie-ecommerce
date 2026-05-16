import '../config/env.js';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Product from '../models/Product.js';
import connectDB from '../config/db.js';
import seedProducts from '../data/seedProducts.js';

const seed = async () => {
  await connectDB();

  console.log(`[seed] Clearing existing products...`);
  await Product.deleteMany({});

  console.log(`[seed] Resetting demo users...`);
  await User.deleteMany({ email: { $in: ['admin@aussie.com', 'demo@aussie.com'] } });

  await User.create({
    name: 'Admin User',
    email: 'admin@aussie.com',
    password: 'admin123',
    role: 'admin',
  });

  await User.create({
    name: 'Demo Shopper',
    email: 'demo@aussie.com',
    password: 'demo123',
    role: 'user',
  });

  console.log(`[seed] Inserting ${seedProducts.length} products...`);
  const products = await Product.insertMany(seedProducts);

  const byCategory = products.reduce((acc, p) => {
    acc[p.category] = (acc[p.category] || 0) + 1;
    return acc;
  }, {});

  console.log('\n[seed] Complete!');
  console.log(`  Products inserted: ${products.length}`);
  console.log('  By category:');
  Object.entries(byCategory)
    .sort(([a], [b]) => a.localeCompare(b))
    .forEach(([cat, count]) => console.log(`    - ${cat}: ${count}`));
  console.log('\n  Accounts:');
  console.log('    Admin:  admin@aussie.com / admin123');
  console.log('    Demo:   demo@aussie.com / demo123');

  await mongoose.connection.close();
  process.exit(0);
};

seed().catch((err) => {
  console.error('[seed] Failed:', err);
  process.exit(1);
});
