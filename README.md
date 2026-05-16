# AussieMart — Australian Ecommerce Platform

Full-stack ecommerce website built for the Australian market with AUD pricing, GST-inclusive products, and nationwide shipping.

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | React, Vite, Tailwind CSS, React Router, Axios |
| **Backend** | Node.js, Express.js, MongoDB, JWT, bcrypt |
| **Admin** | React, Vite, Tailwind CSS |
| **Payments** | Stripe (AUD) |
| **Images** | Cloudinary |

## Project Structure

```
aussie-ecommerce/
├── backend/          # REST API (MVC)
├── frontend/         # Customer storefront
├── admin/            # Admin dashboard
└── README.md
```

## Features

- User authentication (JWT)
- Product listing, details, categories & search
- Shopping cart & wishlist
- Checkout with Stripe
- Order tracking
- User profile dashboard
- Product reviews & ratings
- Admin dashboard (products, orders, stats)
- Cloudinary image upload
- Responsive mobile-friendly UI

## Quick Start

### Prerequisites

- Node.js 18+
- MongoDB running locally or Atlas URI
- Stripe account (test keys)
- Cloudinary account (optional, for uploads)

### 1. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your MongoDB, JWT, Stripe, and Cloudinary keys
npm install
npm run seed    # Creates sample products + demo users
npm run dev     # http://localhost:5001 (avoid 5000 — macOS AirPlay uses it)
```

### 2. Frontend (Store)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev     # http://localhost:5173
```

### 3. Admin Dashboard

```bash
cd admin
cp .env.example .env
npm install
npm run dev     # http://localhost:5174
```

## Demo Accounts (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@aussie.com | admin123 |
| Customer | demo@aussie.com | demo123 |

## API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| GET | `/api/products` | List products (filters: category, search, featured) |
| GET | `/api/products/:id` | Product details |
| POST | `/api/products/:id/reviews` | Add review |
| GET/POST | `/api/cart` | Cart operations |
| GET/POST | `/api/wishlist` | Wishlist |
| POST | `/api/orders` | Create order |
| POST | `/api/payments/create-checkout-session` | Stripe checkout |
| GET | `/api/admin/stats` | Admin dashboard stats |

## Environment Variables

See `.env.example` in each folder:

- **backend**: `MONGODB_URI`, `JWT_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `CLOUDINARY_*`
- **frontend**: `VITE_API_URL`, `VITE_STRIPE_PUBLISHABLE_KEY`
- **admin**: `VITE_API_URL`

## Stripe Webhook

For local development, use the Stripe CLI:

```bash
stripe listen --forward-to localhost:5001/api/payments/webhook
```

Copy the webhook signing secret to `STRIPE_WEBHOOK_SECRET` in backend `.env`.

## Production Notes

- Set `NODE_ENV=production`
- Use strong `JWT_SECRET`
- Configure CORS origins (`CLIENT_URL`, `ADMIN_URL`)
- Enable HTTPS and secure cookies
- Use MongoDB Atlas for production database

## License

MIT
