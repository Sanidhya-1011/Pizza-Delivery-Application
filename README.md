# 🍕 PizzaHub — Full Stack Pizza Delivery Application

A complete pizza delivery application built with **React**, **Node.js**, and **MongoDB**.

## 📋 All 10 Tasks Implemented

| # | Task | Status |
|---|------|--------|
| 1 | Full stack app with React, MongoDB, Node.js | ✅ |
| 2 | Admin & User auth (register, verify email, forgot/reset password) | ✅ |
| 3 | Pizza varieties dashboard after login | ✅ |
| 4 | Custom pizza builder (5 bases, 5 sauces, 5 cheeses, 8 veggies) | ✅ |
| 5 | Razorpay payment (test mode + test success button) | ✅ |
| 6 | Admin inventory management (CRUD) | ✅ |
| 7 | Stock deduction after orders + reflected in admin dashboard | ✅ |
| 8 | Email alert to admin when stock goes below threshold | ✅ |
| 9 | Admin updates order status (Received → Kitchen → Delivery) | ✅ |
| 10 | Real-time status updates in user dashboard (Socket.io) | ✅ |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### 1. Configure Environment Variables

**Server** (`server/.env`):
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/pizza-app   # or your Atlas URI
JWT_SECRET=your_secret_key
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password              # Google App Password
ADMIN_EMAIL=admin_email@gmail.com              # Where low-stock alerts go
RAZORPAY_KEY_ID=rzp_test_1DP5mmOlF5G5ag       # Test key (pre-filled)
RAZORPAY_KEY_SECRET=your_razorpay_test_secret
CLIENT_URL=http://localhost:5173
```

**Client** (`client/.env`):
```env
VITE_API_URL=http://localhost:5000/api
VITE_RAZORPAY_KEY_ID=rzp_test_1DP5mmOlF5G5ag
```

### 2. Start MongoDB
```bash
# Local
mongod

# Or use MongoDB Atlas connection string in .env
```

### 3. Start the Server
```bash
cd server
npm start
```

### 4. Create Admin Account
```bash
cd server
node createAdmin.js
# Admin: admin@pizzahub.com / Admin@123
```

### 5. Start the Client
```bash
cd client
npm run dev
```

### 6. Open the App
- **User App**: http://localhost:5173
- **Admin Login**: admin@pizzahub.com / Admin@123

---

## 📁 Project Structure

```
Level 3/
├── server/
│   ├── src/
│   │   ├── models/        User, Pizza, Inventory, Order
│   │   ├── routes/        auth, pizza, order, payment, admin
│   │   ├── middleware/    auth.js (JWT + role protection)
│   │   └── utils/         email, razorpay, stockAlert, seed, seedInventory
│   ├── createAdmin.js
│   └── .env
└── client/
    ├── src/
    │   ├── api/           Axios API client
    │   ├── context/       AuthContext, CartContext
    │   ├── components/    Navbar
    │   └── pages/
    │       ├── LandingPage, Login, Register
    │       ├── ForgotPassword, ResetPassword, VerifyEmail
    │       ├── UserDashboard, CustomPizza, Checkout, UserOrders
    │       └── AdminDashboard, AdminInventory, AdminOrders
    └── .env
```

---

## 🔐 Auth Flow
1. Register → Email verification sent
2. Click link in email → Account activated
3. Login → JWT token stored
4. Forgot password → Reset link emailed

## 🍕 Custom Pizza Flow
1. Choose base (Thin, Thick, Stuffed, Whole Wheat, Gluten-Free)
2. Choose sauce (Tomato, BBQ, Pesto, Alfredo, Buffalo)
3. Choose cheese (Mozzarella, Cheddar, Parmesan, Vegan, Mixed)
4. Choose veggies (8 options, multi-select)
5. Add to cart → Checkout → Pay

## 💳 Payment (Razorpay Test Mode)
- Click **"Pay with Razorpay"** → Razorpay checkout opens
- Use test card: `4111 1111 1111 1111` / any future date / any CVV
- Or click **"Test — Click Success"** to simulate instant payment

## 📧 Email Setup (Gmail)
1. Enable 2FA on your Gmail
2. Go to Google Account → Security → App Passwords
3. Create an App Password for "Mail"
4. Use it as `EMAIL_PASS` in server/.env
