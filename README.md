# Lumos E-Commerce Platform

A full-stack, role-based e-commerce platform supporting **Admin**, **Sales Person**, and **User** roles.

## Tech Stack

- **Frontend:** React.js (Vite)
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose)
- **Authentication & Security:** JWT, bcrypt
- **Media Storage:** Cloudinary
- **Payments:** Razorpay (Test Mode)
- **Deployment:** Render (Backend), Vercel (Frontend)

## User Roles

- **User (Customer):** Browse products, manage cart, complete checkout via Razorpay (Test Mode), and track orders.
- **Sales Person:** Create and update products with images, view orders, and update fulfillment statuses.
- **Admin:** Full access to products, orders, store analytics, and user role management.

## Project Structure

```text
Lumos-Ecommerce/
├── client/          # React + Vite frontend
├── server/          # Node.js + Express backend
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       └── utils/
├── .gitignore
└── README.md
```

## Local Setup (Milestone 1)

### 1. Backend (`server/`)

```powershell
cd server
Copy-Item .env.example .env
npm.cmd install
npm.cmd run dev
```

Verify the health endpoint at: `http://localhost:5000/api/health`

### 2. Frontend (`client/`)

```powershell
cd client
Copy-Item .env.example .env
npm.cmd install
npm.cmd run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).
