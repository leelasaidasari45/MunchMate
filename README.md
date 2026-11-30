# 🍽️ MunchMate – Smart Dining Platform

> **"Skip The Queue, Not The Flavor."**

MunchMate is a modern full-stack MERN (MongoDB, Express, React, Node.js) platform for restaurant pre-ordering and table reservations. It synchronizes customer arrival times with live kitchen preparation so that meals are hot and ready the moment diners walk through the door.

---

## ✨ Key Features

- **🔍 Smart Restaurant Discovery**: Explore top-rated restaurants, search by name, dish, or city, and filter by popular food categories (Pizza, Burger, Indian, Chinese, Cafe, and more).
- **📋 Menu Pre-Ordering**: Browse interactive digital menus with real-time preparation times, dish descriptions, and pricing before arriving.
- **📅 Guaranteed Table Reservation**: Select dining date, arrival time, and table capacity without waiting in long queues.
- **💳 Fair 50% Advance Model**: Secure table bookings and kitchen preparation by paying just 50% advance, settling the remaining balance at the venue.
- **⏱️ Real-Time Order Tracking**: Live status updates (*Order Placed* ➔ *Preparing Your Food* ➔ *Ready for Pickup* ➔ *Enjoy Your Meal*) powered by Socket.IO.
- **👨‍🍳 Comprehensive Restaurant Dashboard**:
  - Live order management with preparation timer controls.
  - Interactive table occupancy management.
  - Full menu catalog management (add, edit, remove, toggle availability).
  - Business analytics and order history.

---

## 🛠️ Technology Stack

### **Frontend**
- **React.js** (Vite-powered SPA)
- **React Router** for declarative client-side routing
- **Lucide React** for icons
- **Socket.io-Client** for real-time order tracking
- **Recharts** for restaurant analytics
- **CSS3** with a warm modern theme (`#FFF8F0`, `#E8440A`, `#FF7A00`)

### **Backend**
- **Node.js** & **Express.js** REST API
- **MongoDB** & **Mongoose** for document modeling
- **Socket.IO** for bi-directional live events
- **JWT (JSON Web Tokens)** & **Bcrypt** for secure role-based authentication (Customer & Restaurant Owner)
- **Cloudinary** & **Multer** for cloud image storage

---

## 📁 Project Architecture

```
Munch-Mate/
├── backend/
│   ├── config/             # Database connection & Cloudinary setup
│   ├── controllers/        # Route controllers (Auth, Restaurant, Menu, Table, Order)
│   ├── middleware/         # JWT authentication & error handling
│   ├── models/             # Mongoose schemas (User, Restaurant, MenuItem, Table, Order)
│   ├── routes/             # Express API routes
│   ├── socket/             # Socket.IO handlers for real-time tracking
│   ├── server.js           # Server entry point
│   └── .env.example        # Environment variables template
│
├── frontend/
│   ├── public/             # Static assets & icons
│   ├── src/
│   │   ├── components/     # Reusable components (Navbar, Footer, RestaurantCard, Loader)
│   │   ├── context/        # React Context (AuthContext, CartContext)
│   │   ├── pages/          # Application views
│   │   │   ├── customer/   # LandingPage, Home (Discovery), RestaurantDetails, Booking, Cart, Payment, OrderStatus, Profile
│   │   │   ├── restaurant/ # Dashboard, MenuManagement, OrderManagement, TableManagement
│   │   │   └── auth/       # Login, Register
│   │   ├── services/       # Axios API client
│   │   ├── styles/         # CSS styles matching design system
│   │   ├── App.jsx         # App routes & layout wrapper
│   │   └── main.jsx        # App entry point
│   ├── index.html
│   └── .env.example        # Frontend environment variables template
│
└── README.md
```

---

## 🚀 Getting Started

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [MongoDB](https://www.mongodb.com/) (Local or Atlas URI)
- [Git](https://git-scm.com/)

### 2. Clone the Repository
```bash
git clone https://github.com/leelasaidasari45/MunchMate.git
cd MunchMate
```

### 3. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create your `.env` file from the example:
   ```bash
   cp .env.example .env
   ```
   Configure the following variables in `backend/.env`:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_secret_jwt_key
   CLOUDINARY_CLOUD_NAME=your_cloudinary_name
   CLOUDINARY_API_KEY=your_cloudinary_key
   CLOUDINARY_API_SECRET=your_cloudinary_secret
   FRONTEND_URL=http://localhost:5173
   ```
4. Start the backend server:
   ```bash
   npm run dev
   # Server runs at http://localhost:5000
   ```

### 4. Frontend Setup
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create your `.env` file from the example:
   ```bash
   cp .env.example .env
   ```
   Ensure `frontend/.env` contains:
   ```env
   VITE_API_URL=http://localhost:5000/api
   VITE_SOCKET_URL=http://localhost:5000
   ```
4. Start the frontend development server:
   ```bash
   npm run dev
   # Vite development server runs at http://localhost:5173
   ```

---

## 🔐 Environment Variables Notice

> **IMPORTANT**: `.env` files contain sensitive secrets and credentials. They are included in `.gitignore` and must **never** be committed to public version control. Use `.env.example` as a reference.

---

## 📄 License

This project is licensed under the MIT License.

---

## 👨‍💻 Author

- **Leela Sai Dasari** – [GitHub](https://github.com/leelasaidasari45)

