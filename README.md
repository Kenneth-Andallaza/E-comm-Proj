# Role-Based E-Commerce Application

A full-stack e-commerce demo with **Customer**, **Seller**, and **Administrator** roles. It includes JWT authentication, bcrypt password hashing, protected dashboards, seeded sample data, carts, wishlists, orders, product reviews, and responsive React screens.

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, React Router, Axios
- Backend: Node.js, Express.js, MongoDB, Mongoose
- Authentication: JWT, bcrypt

## Demo Accounts

| Role | Email | Password |
| --- | --- | --- |
| Administrator | `admin@example.com` | `Admin123!` |
| Seller | `seller@example.com` | `Seller123!` |
| Customer | `customer1@example.com` | `Customer123!` |
| Customer | `customer2@example.com` | `Customer123!` |
| Customer | `customer3@example.com` | `Customer123!` |

These credentials are also displayed on the login page.

## Installation

1. Install dependencies:

```bash
npm install
npm run install:all
```

2. Create backend environment file:

```bash
copy server\.env.example server\.env
```

3. Update `server/.env` if needed. By default the checked-in local demo file can launch an embedded MongoDB runtime with `USE_MEMORY_MONGO=true`. If you prefer your installed MongoDB service or Atlas, set `USE_MEMORY_MONGO=false` and use:

```bash
mongodb://127.0.0.1:27017/ecomm-proj
```

4. Start MongoDB locally only if `USE_MEMORY_MONGO=false`.

5. Run the app:

```bash
npm run dev
```

- API: `http://localhost:5000/api`
- Frontend: `http://localhost:5173`

The server seeds demo users, categories, 24 products, reviews, carts, wishlists, and completed/pending orders automatically on startup when `AUTO_SEED=true`.

## Useful Scripts

```bash
npm run dev          # run server and client together
npm run server       # run only Express API
npm run client       # run only React app
npm run build        # build React app
npm run seed         # run database seeder manually
```

## Persistent MongoDB

For quick local demos, `server/.env` currently uses:

```bash
USE_MEMORY_MONGO=true
```

This starts a local embedded MongoDB process when the API starts. It is convenient for testing, but data may reset between runs. For a final submission or deployment, use MongoDB Atlas or a working local MongoDB service:

```bash
USE_MEMORY_MONGO=false
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>/<database>
```

After changing the connection string, start the backend. The seed runs automatically when `AUTO_SEED=true`.

## Deployment Notes

Recommended deployment setup:

- Frontend: Vercel or Netlify
- Backend: Render, Railway, or Fly.io
- Database: MongoDB Atlas

Backend environment variables:

```bash
PORT=5000
MONGO_URI=<your MongoDB Atlas URI>
JWT_SECRET=<long random production secret>
JWT_EXPIRES_IN=7d
CLIENT_URL=<deployed frontend URL>
AUTO_SEED=true
USE_MEMORY_MONGO=false
```

Frontend environment variable:

```bash
VITE_API_URL=<deployed backend URL>/api
```

## API Endpoints

All authenticated requests use:

```http
Authorization: Bearer <jwt>
```

### Authentication

- `POST /api/auth/register` - register a customer account
- `POST /api/auth/login` - log in and receive a JWT
- `GET /api/auth/me` - get current user
- `PUT /api/auth/profile` - update current user's profile

### Products

- `GET /api/products` - list products with optional `search`, `category`, `seller`, `featured`, `sort`
- `GET /api/products/:id` - product details
- `POST /api/products` - create product, seller/admin only
- `PUT /api/products/:id` - update product, owner seller/admin only
- `DELETE /api/products/:id` - delete product, owner seller/admin only
- `POST /api/products/:id/reviews` - add/update customer review

### Categories

- `GET /api/categories` - list categories
- `POST /api/categories` - create category, admin only
- `PUT /api/categories/:id` - update category, admin only
- `DELETE /api/categories/:id` - delete category, admin only

### Cart and Wishlist

- `GET /api/cart` - get customer cart
- `POST /api/cart/items` - add product to cart
- `PUT /api/cart/items/:productId` - update quantity
- `DELETE /api/cart/items/:productId` - remove item
- `DELETE /api/cart` - clear cart
- `GET /api/wishlist` - get wishlist
- `POST /api/wishlist/:productId` - add/toggle wishlist item
- `DELETE /api/wishlist/:productId` - remove wishlist item

### Orders

- `POST /api/orders/checkout` - checkout current cart
- `GET /api/orders/my` - current customer's order history
- `GET /api/orders/seller` - seller orders for owned products
- `GET /api/orders` - all orders, admin only
- `PUT /api/orders/:id/status` - update order or shipping status

### Dashboards

- `GET /api/dashboard/admin` - admin analytics
- `GET /api/dashboard/seller` - seller statistics
- `GET /api/dashboard/reports/sales` - sales report, admin only
- `GET /api/dashboard/inventory` - inventory report, seller/admin
