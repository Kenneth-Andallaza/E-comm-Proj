import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Cart from '../models/Cart.js';
import Category from '../models/Category.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import Wishlist from '../models/Wishlist.js';
import { currency, slugify } from './format.js';

dotenv.config();

const demoUsers = [
  {
    name: 'Avery Admin',
    email: 'admin@example.com',
    password: 'Admin123!',
    role: 'admin',
    phone: '555-0100'
  },
  {
    name: 'Sam Seller',
    email: 'seller@example.com',
    password: 'Seller123!',
    role: 'seller',
    phone: '555-0110'
  },
  {
    name: 'Casey Customer',
    email: 'customer1@example.com',
    password: 'Customer123!',
    role: 'customer',
    phone: '555-0121',
    address: { street: '120 Market Street', city: 'Austin', state: 'TX', postalCode: '73301', country: 'United States' }
  },
  {
    name: 'Jordan Customer',
    email: 'customer2@example.com',
    password: 'Customer123!',
    role: 'customer',
    phone: '555-0122',
    address: { street: '48 Pine Avenue', city: 'Seattle', state: 'WA', postalCode: '98101', country: 'United States' }
  },
  {
    name: 'Riley Customer',
    email: 'customer3@example.com',
    password: 'Customer123!',
    role: 'customer',
    phone: '555-0123',
    address: { street: '900 Lake Shore Drive', city: 'Chicago', state: 'IL', postalCode: '60611', country: 'United States' }
  }
];

const categorySeed = [
  {
    name: 'Electronics',
    description: 'Connected devices, audio gear, and everyday tech essentials.',
    image: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=900&q=80'
  },
  {
    name: 'Home & Kitchen',
    description: 'Modern tools and thoughtful upgrades for home life.',
    image: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=900&q=80'
  },
  {
    name: 'Fashion',
    description: 'Wearable favorites for workdays, weekends, and travel.',
    image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=900&q=80'
  },
  {
    name: 'Fitness',
    description: 'Training gear and recovery tools for active routines.',
    image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80'
  },
  {
    name: 'Beauty',
    description: 'Skin care, grooming, and daily self-care staples.',
    image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=80'
  },
  {
    name: 'Books & Stationery',
    description: 'Desk goods, journals, and reading picks for focused days.',
    image: 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=900&q=80'
  }
];

const productSeed = [
  ['Aura Wireless Headphones', 'Electronics', 129.99, 169.99, 'Sonex', 34, true, 78, 'Noise cancelling headphones with plush ear cups, 36-hour battery life, and fast pairing.', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80'],
  ['Volt Mini Speaker', 'Electronics', 59.99, 79.99, 'Sonex', 48, true, 121, 'A compact waterproof speaker with crisp sound and a travel-ready strap.', 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80'],
  ['Focus Mechanical Keyboard', 'Electronics', 88.5, 119.0, 'Keylab', 19, false, 45, 'Hot-swappable keyboard with tactile switches and adjustable white backlighting.', 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80'],
  ['Pulse Smart Watch', 'Electronics', 149.0, 199.0, 'Northline', 22, true, 94, 'Fitness tracking, notifications, sleep insights, and a bright all-day display.', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80'],
  ['DockPro USB-C Hub', 'Electronics', 42.99, 54.99, 'Bridge', 62, false, 36, 'Seven-port USB-C hub with HDMI, card reader, and fast charging pass-through.', 'https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=900&q=80'],
  ['Linen Cloud Sheet Set', 'Home & Kitchen', 96.0, 129.0, 'CasaKind', 27, true, 68, 'Breathable linen-blend sheets that soften beautifully after every wash.', 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80'],
  ['Matte Ceramic Dinnerware', 'Home & Kitchen', 74.99, 99.99, 'CasaKind', 13, false, 52, 'Sixteen-piece dinnerware set with a durable satin glaze.', 'https://images.unsplash.com/photo-1603199506016-b9a594b593c0?auto=format&fit=crop&w=900&q=80'],
  ['Pour Over Coffee Kit', 'Home & Kitchen', 39.99, 49.99, 'Brewly', 41, true, 88, 'Glass dripper, stainless filter, scoop, and server for clean morning coffee.', 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80'],
  ['Compact Air Purifier', 'Home & Kitchen', 118.0, 149.0, 'BreatheCo', 11, false, 31, 'Quiet purifier with HEPA filtration for bedrooms, offices, and small apartments.', 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=900&q=80'],
  ['Herb Garden Starter', 'Home & Kitchen', 24.99, 32.99, 'Sprout', 55, false, 25, 'Indoor herb kit with basil, mint, cilantro, biodegradable pots, and soil discs.', 'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=900&q=80'],
  ['Everyday Canvas Tote', 'Fashion', 28.0, 38.0, 'Threadwell', 70, true, 142, 'Heavy canvas tote with reinforced handles and interior organization pockets.', 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=80'],
  ['Tailored Travel Jacket', 'Fashion', 135.0, 180.0, 'Threadwell', 16, false, 34, 'Lightweight jacket with wrinkle-resistant fabric and hidden travel pockets.', 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=900&q=80'],
  ['Soft Knit Beanie', 'Fashion', 18.99, 24.99, 'Northloom', 83, false, 59, 'Warm ribbed beanie made with a soft recycled yarn blend.', 'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=900&q=80'],
  ['Minimal Leather Wallet', 'Fashion', 44.99, 59.99, 'Northloom', 39, true, 73, 'Slim full-grain leather wallet with RFID lining and six card slots.', 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=900&q=80'],
  ['Trail Running Pack', 'Fitness', 64.99, 84.99, 'PeakForm', 24, true, 64, 'Light hydration vest with front pockets, reflective trim, and bounce-free fit.', 'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=900&q=80'],
  ['Grip Yoga Mat', 'Fitness', 49.0, 65.0, 'PeakForm', 58, false, 97, 'Non-slip mat with extra cushioning and a washable carrying strap.', 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=900&q=80'],
  ['Adjustable Dumbbell Pair', 'Fitness', 189.0, 240.0, 'IronKind', 9, true, 41, 'Space-saving dumbbells with quick-select weight changes from 5 to 50 pounds.', 'https://images.unsplash.com/photo-1517963628607-235ccdd5476c?auto=format&fit=crop&w=900&q=80'],
  ['Recovery Massage Roller', 'Fitness', 34.99, 44.99, 'IronKind', 37, false, 29, 'Textured roller for warmups, recovery, and mobility work.', 'https://images.unsplash.com/photo-1605296867424-35fc25c9212a?auto=format&fit=crop&w=900&q=80'],
  ['Hydrating Face Serum', 'Beauty', 32.0, 42.0, 'LumaSkin', 46, true, 83, 'Lightweight daily serum with hyaluronic acid and niacinamide.', 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80'],
  ['Botanical Hand Cream Trio', 'Beauty', 26.0, 34.0, 'LumaSkin', 65, false, 56, 'Three fast-absorbing hand creams scented with citrus, rose, and cedar.', 'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&w=900&q=80'],
  ['Daily Mineral Sunscreen', 'Beauty', 21.99, 28.99, 'ClearDay', 52, true, 91, 'Broad spectrum SPF with a sheer finish and fragrance-free formula.', 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=80'],
  ['Desk Planner Bundle', 'Books & Stationery', 22.99, 30.0, 'Papertrail', 44, true, 67, 'Undated planner, sticky notes, fine-tip pens, and page flags for focused planning.', 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=900&q=80'],
  ['Hardcover Reading Journal', 'Books & Stationery', 17.5, 24.0, 'Papertrail', 36, false, 28, 'Cloth-bound journal with reading logs, review pages, and quote sections.', 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80'],
  ['Brass Desk Lamp', 'Books & Stationery', 72.0, 95.0, 'Lumio', 18, false, 38, 'Adjustable desk lamp with warm LED light and a weighted brass-tone base.', 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80']
];

const reviewComments = [
  'Arrived quickly and looked even better than expected.',
  'Excellent quality for the price. I would buy this again.',
  'A practical upgrade that immediately became part of my routine.',
  'The details feel premium and the setup was painless.'
];

async function upsertDemoUser(userSeed) {
  let user = await User.findOne({ email: userSeed.email }).select('+password');
  if (!user) user = new User(userSeed);
  else {
    user.name = userSeed.name;
    user.password = userSeed.password;
    user.role = userSeed.role;
    user.phone = userSeed.phone;
    user.address = userSeed.address;
    user.isActive = true;
  }
  await user.save();
  return user;
}

async function seedUsers() {
  const users = {};
  for (const userSeed of demoUsers) {
    const user = await upsertDemoUser(userSeed);
    users[user.email] = user;
  }
  return users;
}

async function seedCategories() {
  const categories = {};
  for (const category of categorySeed) {
    const saved = await Category.findOneAndUpdate(
      { slug: slugify(category.name) },
      { ...category, slug: slugify(category.name) },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    categories[category.name] = saved;
  }
  return categories;
}

async function seedProducts(categories, seller, customers) {
  const products = [];
  for (let index = 0; index < productSeed.length; index += 1) {
    const [name, categoryName, price, compareAtPrice, brand, inventory, featured, salesCount, description, image] = productSeed[index];
    const slug = slugify(name);
    const product = await Product.findOneAndUpdate(
      { slug },
      {
        name,
        slug,
        description,
        price,
        compareAtPrice,
        brand,
        inventory,
        featured,
        salesCount,
        category: categories[categoryName]._id,
        seller: seller._id,
        images: [image],
        sku: `DEMO-${String(index + 1).padStart(3, '0')}`,
        status: 'active'
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    if (product.reviews.length === 0) {
      const reviewOne = customers[index % customers.length];
      const reviewTwo = customers[(index + 1) % customers.length];
      product.reviews.push(
        { user: reviewOne._id, name: reviewOne.name, rating: 4 + (index % 2), comment: reviewComments[index % reviewComments.length] },
        { user: reviewTwo._id, name: reviewTwo.name, rating: 5, comment: reviewComments[(index + 1) % reviewComments.length] }
      );
      product.recalculateRating();
      await product.save();
    }

    products.push(product);
  }
  return products;
}

async function seedCartsAndWishlists(customers, products) {
  await Promise.all(
    customers.map((customer, index) =>
      Cart.findOneAndUpdate(
        { user: customer._id },
        {
          user: customer._id,
          items: [
            { product: products[index]._id, quantity: 1 + index },
            { product: products[index + 6]._id, quantity: 1 }
          ]
        },
        { new: true, upsert: true }
      )
    )
  );

  await Promise.all(
    customers.map((customer, index) =>
      Wishlist.findOneAndUpdate(
        { user: customer._id },
        { user: customer._id, products: [products[index + 2]._id, products[index + 10]._id, products[index + 18]._id] },
        { new: true, upsert: true }
      )
    )
  );
}

function orderTotals(items) {
  const subtotal = currency(items.reduce((sum, item) => sum + item.price * item.quantity, 0));
  const shipping = subtotal > 100 ? 0 : 8.99;
  const tax = currency(subtotal * 0.0825);
  return { subtotal, shipping, tax, total: currency(subtotal + shipping + tax) };
}

async function seedOrders(customers, seller, products) {
  const existingOrders = await Order.countDocuments();
  if (existingOrders > 0) return;

  const orderPlans = [
    { customer: customers[0], indexes: [0, 7], quantities: [1, 2], status: 'completed', shippingStatus: 'delivered', daysAgo: 34 },
    { customer: customers[1], indexes: [10, 20], quantities: [2, 1], status: 'completed', shippingStatus: 'delivered', daysAgo: 22 },
    { customer: customers[2], indexes: [3, 15], quantities: [1, 1], status: 'shipped', shippingStatus: 'shipped', daysAgo: 8 },
    { customer: customers[0], indexes: [16], quantities: [1], status: 'paid', shippingStatus: 'processing', daysAgo: 2 },
    { customer: customers[1], indexes: [21, 13], quantities: [1, 1], status: 'pending', shippingStatus: 'processing', daysAgo: 1 },
    { customer: customers[2], indexes: [5, 19], quantities: [1, 3], status: 'processing', shippingStatus: 'packed', daysAgo: 3 }
  ];

  for (const plan of orderPlans) {
    const items = plan.indexes.map((productIndex, itemIndex) => {
      const product = products[productIndex];
      return {
        product: product._id,
        seller: seller._id,
        name: product.name,
        image: product.images[0],
        price: product.price,
        quantity: plan.quantities[itemIndex],
        shippingStatus: plan.shippingStatus
      };
    });
    const totals = orderTotals(items);
    const createdAt = new Date(Date.now() - plan.daysAgo * 24 * 60 * 60 * 1000);
    await Order.create({
      customer: plan.customer._id,
      items,
      shippingAddress: plan.customer.address,
      paymentMethod: 'Demo Card',
      status: plan.status,
      paidAt: plan.status !== 'pending' ? createdAt : undefined,
      deliveredAt: plan.status === 'completed' ? createdAt : undefined,
      ...totals,
      createdAt,
      updatedAt: createdAt
    });
  }
}

export async function seedDatabase() {
  const usersByEmail = await seedUsers();
  const categories = await seedCategories();
  const customers = [
    usersByEmail['customer1@example.com'],
    usersByEmail['customer2@example.com'],
    usersByEmail['customer3@example.com']
  ];
  const products = await seedProducts(categories, usersByEmail['seller@example.com'], customers);
  await seedCartsAndWishlists(customers, products);
  await seedOrders(customers, usersByEmail['seller@example.com'], products);
  console.log('Database seed complete: demo users, products, orders, carts, wishlists, and reviews are ready.');
}

if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  connectDB()
    .then(seedDatabase)
    .then(() => mongoose.connection.close())
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

