# Saroj Enterprise — Industrial Generator Manufacturing & Sales Platform

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application with a public industrial business website and a protected Admin Panel for managing diesel generator products (with Cloudinary image uploads) and customer inquiries.

---

## Tech Stack

- **Frontend:** React.js (JavaScript), Vite, Tailwind CSS, React Router DOM, Axios, Lucide React, React Hot Toast
- **Backend:** Node.js, Express.js (JavaScript), Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, Multer, Helmet, CORS
- **Database:** MongoDB
- **Image Storage:** Cloudinary

---

## Project Structure

```text
generator-website/
  backend/
    config/          # MongoDB & Cloudinary configuration
    controllers/     # Auth, Product, Inquiry, Dashboard controllers
    middleware/      # JWT auth, Multer upload, error handling
    models/          # Admin, Product, Inquiry Mongoose schemas
    routes/          # Express REST API routes
    scripts/         # Admin seed script (seedAdmin.js)
    services/        # Cloudinary upload & delete helpers
    utils/           # Async handler & unique slug generator
    .env.example
    server.js
    package.json
  frontend/
    public/images/   # Local industrial generator imagery
    src/
      admin/         # AdminLogin, AdminLayout, Dashboard, Product CRUD, Inquiries
      components/    # Navbar, Footer, ProductCard, Skeletons, ConfirmModal
      context/       # AuthContext
      hooks/         # usePageMeta (SEO title/description)
      layouts/       # PublicLayout
      pages/         # Home, About, Products, ProductDetails, Contact
      services/      # Axios API client & service modules
      utils/         # Configurable company information (companyConfig.js)
      App.jsx
      main.jsx
    .env.example
    package.json
  README.md
```

---

## 1. Environment Variable Setup

### Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env` and fill in your credentials:

```bash
cp backend/.env.example backend/.env
```

Required variables:
- `PORT=5000`
- `MONGODB_URI=` — Your MongoDB connection string (MongoDB Atlas or local MongoDB)
- `JWT_SECRET=` — Long random secret string for signing JWT tokens
- `CLOUDINARY_CLOUD_NAME=` — Your Cloudinary cloud name
- `CLOUDINARY_API_KEY=` — Your Cloudinary API key
- `CLOUDINARY_API_SECRET=` — Your Cloudinary API secret
- `CLIENT_URL=http://localhost:5173` — Frontend URL for CORS
- `ADMIN_EMAIL=` — Initial admin email for seeding
- `ADMIN_PASSWORD=` — Initial admin password for seeding

### Frontend (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env`:

```bash
cp frontend/.env.example frontend/.env
```

Required variable:
- `VITE_API_URL=http://localhost:5000/api`

---

## 2. Installation

Install dependencies for both backend and frontend:

```bash
cd backend && npm install
cd ../frontend && npm install
```

---

## 3. Seed Initial Admin Account

Ensure `MONGODB_URI`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` are set in `backend/.env`, then run:

```bash
cd backend
npm run seed:admin
```

Public admin registration is disabled by design.

---

## 4. Running the Application

### Start Backend (Development)
```bash
cd backend
npm run dev
```

### Start Frontend (Development)
```bash
cd frontend
npm run dev
```

### Production Build (Frontend)
```bash
cd frontend
npm run build
```

---

## 5. Configurable Company Information

All public company details (name, phone numbers, WhatsApp number, email addresses, physical address, Google Maps embed URL, business hours, stats, services, and testimonials) are centralized in:

`frontend/src/utils/companyConfig.js`

---

## 6. REST API Endpoints

### Authentication
- `POST /api/auth/login` — Admin login (returns JWT)
- `GET /api/auth/me` — Get authenticated admin profile (Protected)

### Products
- `GET /api/products` — List products with search, category, and pagination (Public sees active only)
- `GET /api/products/featured` — List active & featured products for homepage
- `GET /api/products/:slug` — Get product details & related products
- `POST /api/products` — Create product + upload images to Cloudinary (Protected)
- `PUT /api/products/:id` — Update product & manage Cloudinary images (Protected)
- `DELETE /api/products/:id` — Delete product + remove Cloudinary images (Protected)

### Inquiries
- `POST /api/inquiries` — Submit customer inquiry (Public)
- `GET /api/inquiries` — List all inquiries with filters (Protected)
- `GET /api/inquiries/:id` — Get single inquiry (Protected)
- `PUT /api/inquiries/:id` — Update inquiry status (`New`, `Contacted`, `Completed`) (Protected)
- `DELETE /api/inquiries/:id` — Delete inquiry (Protected)

### Dashboard
- `GET /api/dashboard/stats` — Admin dashboard counts and recent items (Protected)
