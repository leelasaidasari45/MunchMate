const dotenv = require('dotenv');
// Load environment variables immediately before any other module loads
dotenv.config();

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const connectDB = require('./config/db');
const socketHandler = require('./socket/socket');
const { setIO } = require('./socket/socketInstance'); // Shared io instance for controllers
const { errorHandler, notFound } = require('./middleware/errorMiddleware');

// Import all routes
const authRoutes = require('./routes/authRoutes');
const restaurantRoutes = require('./routes/restaurantRoutes');
const menuRoutes = require('./routes/menuRoutes');
const tableRoutes = require('./routes/tableRoutes');
const orderRoutes = require('./routes/orderRoutes');
const contactRoutes = require('./routes/contactRoutes');

// Connect to MongoDB
connectDB();

const app = express();

// ─── CORS Configuration ───────────────────────────────────────────────────────
// Allow requests from our frontend (React app on port 5173)
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  })
);

// ─── Body Parsers ─────────────────────────────────────────────────────────────
// Allow Express to read JSON bodies from incoming requests
app.use(express.json());
// Allow Express to read form data (URL-encoded bodies)
app.use(express.urlencoded({ extended: true }));

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/restaurants', restaurantRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/tables', tableRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/contact', contactRoutes);

// ─── Health Check Route ───────────────────────────────────────────────────────
// Visit http://localhost:5000/api/health to confirm the server is running
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: '🍔 MunchMate API is running!',
    timestamp: new Date().toISOString(),
  });
});

// ─── Error Handling Middleware ────────────────────────────────────────────────
// These MUST be at the bottom — after all routes
app.use(notFound);     // Handles requests to routes that don't exist (404)
app.use(errorHandler); // Handles all other errors

// ─── HTTP Server + Socket.IO ──────────────────────────────────────────────────
// We wrap Express in an HTTP server so Socket.IO can share the same port
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Attach Socket.IO event handlers
socketHandler(io);

// Store io in the shared instance so controllers can emit events
setIO(io);

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 MunchMate Backend running on http://localhost:${PORT}`);
  console.log(`📡 Environment: ${process.env.NODE_ENV}`);
});

