// Run with: npm run seed
require('dotenv').config();
const connectDB = require('./config/db');
const Product = require('./models/Product');
const User = require('./models/User');

const products = [
  {
    name: 'Super Eagles Home Jersey 2025/26',
    description: 'The iconic green home kit with the classic feather trim, made for match day energy.',
    category: 'home',
    price: 25000,
    oldPrice: 30000,
    image: 'jersey-home.svg',
    colors: ['green'],
    featured: true,
    stock: 80,
  },
  {
    name: 'Super Eagles Away Jersey 2025/26',
    description: 'Crisp white away kit with green accents, built for travel fixtures.',
    category: 'away',
    price: 25000,
    image: 'jersey-away.svg',
    colors: ['white'],
    featured: true,
    stock: 65,
  },
  {
    name: 'Super Eagles Anniversary Third Kit',
    description: 'Limited edition third kit celebrating Nigerian football heritage.',
    category: 'third',
    price: 32000,
    image: 'jersey-third.svg',
    colors: ['black'],
    featured: true,
    stock: 40,
  },
  {
    name: 'USA 94 Retro Jersey',
    description: 'A tribute to the legendary 1994 World Cup squad, bold and unmistakable.',
    category: 'retro',
    price: 28000,
    image: 'jersey-retro.svg',
    colors: ['green'],
    stock: 30,
  },
  {
    name: 'Atlanta 96 Gold Retro Jersey',
    description: 'Commemorating Olympic gold — the shirt that made history in Atlanta.',
    category: 'retro',
    price: 29000,
    image: 'jersey-retro-gold.svg',
    colors: ['green'],
    stock: 25,
  },
  {
    name: 'Super Eagles Goalkeeper Jersey',
    description: 'High-visibility goalkeeper kit built for shot-stoppers.',
    category: 'goalkeeper',
    price: 26000,
    image: 'jersey-gk.svg',
    colors: ['black'],
    stock: 20,
  },
  {
    name: 'Super Eagles Kids Home Jersey',
    description: 'The same home kit, sized for the next generation of eagles.',
    category: 'kids',
    price: 15000,
    image: 'jersey-kids.svg',
    colors: ['green'],
    sizes: ['4-5Y', '6-7Y', '8-9Y', '10-11Y', '12-13Y'],
    stock: 50,
  },
  {
    name: 'Super Eagles Training Jersey',
    description: 'Lightweight breathable training top for pre-match warm-ups.',
    category: 'home',
    price: 18000,
    image: 'jersey-training.svg',
    colors: ['green'],
    stock: 45,
  },
];

async function seed() {
  await connectDB();

  await Product.deleteMany({});
  await Product.insertMany(products);
  console.log(`✅ Seeded ${products.length} products`);

  const adminEmail = 'admin@naijajersey.com';
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await User.create({
      name: 'Store Admin',
      email: adminEmail,
      password: 'admin123',
      role: 'admin',
    });
    console.log('✅ Created admin user: admin@naijajersey.com / admin123');
  } else {
    console.log('ℹ️  Admin user already exists');
  }

  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
