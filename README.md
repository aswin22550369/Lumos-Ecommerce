# Lumos E-Commerce Platform

A full-stack, role-based e-commerce application built using React, Node.js, Express and MongoDB. Lumos provides product management, customer shopping, secure authentication, Razorpay payments and role-based dashboards.

## Live Application

- **Frontend:** https://lumos-ecommerce-client.vercel.app/
- **Backend API:** https://lumos-backend-nfb0.onrender.com
- **API Health Check:** https://lumos-backend-nfb0.onrender.com/api/health
- **GitHub Repository:** https://github.com/aswin22550369/Lumos-Ecommerce

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, Bootstrap |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcrypt |
| Image Storage | Cloudinary |
| Payment Gateway | Razorpay (Test Mode) |
| Deployment | Vercel, Render |
| Version Control | Git, GitHub |

## Features

### Customer
- Customer registration and login.
- Browse and search products.
- Filter products by category and price range.
- View product details and images.
- Add products to cart and manage quantities.
- Add and remove wishlist products.
- Checkout using Razorpay.
- View personal orders and order status.

### Salesperson
- Separate salesperson login.
- Create and manage own products.
- Upload product images using Cloudinary.
- View orders containing their products.
- Update order fulfillment status.

### Administrator
- Separate admin login.
- Manage all products.
- Manage all orders.
- Manage users and assign roles.
- View sales dashboard and revenue statistics.

### Security and Integrations
- JWT-based authentication.
- Password hashing with bcrypt.
- Role-based route authorization.
- Razorpay payment signature verification.
- Cloudinary image uploads.
- MongoDB persistence.

## Project Structure

```text
Lumos-Ecommerce/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── utils/
│   │   ├── AdminDashboard.jsx
│   │   ├── AdminOrders.jsx
│   │   ├── AdminProducts.jsx
│   │   ├── AdminUsers.jsx
│   │   ├── AuthModal.jsx
│   │   ├── Checkout.jsx
│   │   ├── MyOrders.jsx
│   │   ├── Wishlist.jsx
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

## Local Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account
- Cloudinary account
- Razorpay account (Test Mode)

### 1. Clone the repository

```bash
git clone https://github.com/aswin22550369/Lumos-Ecommerce.git
cd Lumos-Ecommerce
```

### 2. Configure the backend

```powershell
cd server
Copy-Item .env.example .env
npm.cmd install
```

Configure `server/.env`:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

RAZORPAY_KEY_ID=your_razorpay_test_key_id
RAZORPAY_KEY_SECRET=your_razorpay_test_key_secret
```

Start the backend:

```powershell
npm.cmd run dev
```

Backend health check:

`http://localhost:5000/api/health`

### 3. Configure the frontend

Open a second terminal:

```powershell
cd client
Copy-Item .env.example .env
npm.cmd install
```

Configure `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```powershell
npm.cmd run dev
```

Open the Vite URL, usually:

`http://localhost:5173`

## Environment Variables

| Variable | Purpose |
|---|---|
| MONGO_URI | MongoDB connection |
| JWT_SECRET | JWT signing secret |
| CLIENT_URL | Frontend origin allowed by backend CORS |
| CLOUDINARY_CLOUD_NAME | Cloudinary cloud |
| CLOUDINARY_API_KEY | Cloudinary API key |
| CLOUDINARY_API_SECRET | Cloudinary API secret |
| RAZORPAY_KEY_ID | Razorpay test key ID |
| RAZORPAY_KEY_SECRET | Razorpay test secret |
| VITE_API_URL | Backend API URL used by frontend |

Never commit actual `.env` files or private API credentials.

## Payment Integration

Lumos integrates Razorpay in Test Mode.

The payment flow:

1. Backend creates a Razorpay order.
2. Customer completes the payment through Razorpay Checkout.
3. Frontend sends payment details to the backend.
4. Backend verifies the HMAC SHA-256 signature.
5. Backend checks payment status, amount and currency.
6. The order is marked paid and confirmed.
7. Product stock is updated and the customer's cart is cleared.

Use Razorpay test credentials for local testing. Do not use real payment credentials in public documentation.

## Testing

The following application features have been tested during development:

- Customer, salesperson and admin authentication.
- Product search and category filtering.
- Minimum and maximum price filtering.
- Product creation, editing and deletion.
- Cloudinary image uploads.
- Cart management.
- Wishlist management.
- Razorpay test payment and order confirmation.
- Order history and order management.
- Admin user and role management.
- Admin sales dashboard.
- Salesperson order visibility and status updates.
- Desktop and mobile navigation.
- Production frontend and backend connectivity.
- Production product retrieval from MongoDB Atlas.
- Live customer login, shopping cart and Razorpay test payment.

## Deployment

### Backend — Render

- Root directory: `server`
- Build command: `npm install`
- Start command: `npm start`
- Configure all backend environment variables in Render.
- Set `CLIENT_URL` to `https://lumos-ecommerce-client.vercel.app`.
- Production URL: https://lumos-backend-nfb0.onrender.com

### Frontend — Vercel

- Root directory: `client`
- Build command: `npm run build`
- Output directory: `dist`
- Set `VITE_API_URL` to `https://lumos-backend-nfb0.onrender.com/api`.
- Production URL: https://lumos-ecommerce-client.vercel.app/



## Screenshots

The following screenshots demonstrate the main features of the Lumos E-Commerce application.

### Homepage
![Homepage](screenshots/Homepage.png)

### Product Catalogue
![Product List](screenshots/Produuct_list.png)

### Customer Orders
![Customer Orders](screenshots/Customer_order.png)

### Payment
![Payment](screenshots/Payment.png)

### Salesperson Product Management
![Salesperson Product Management](screenshots/Salesperson_product.png)


## Test Login Credentials

The following dedicated test accounts are provided for assessment and application testing.

| Role          | Email / Username        | Password    |

| Administrator | asurendran024@gmail.com | Aswin2004   |
| Salesperson   | balu@123                | balu@123    |
| Customer      | nandhu@123              | nandhu@123  |

**Note:** These credentials are provided for assessment purposes only.
## Version Control

The project uses Git and GitHub for version control.

- Main branch: `main`
- Feature branch: `feature/final-assessment`

## Author

**Aswin Surendran**

GitHub: https://github.com/aswin22550369
