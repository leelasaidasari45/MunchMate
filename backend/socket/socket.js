const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Socket.IO real-time event handler
// Called once in server.js with the io object
const socketHandler = (io) => {
  // ─── Authentication Middleware for Socket ──────────────────────────────────
  // Before any socket connection is accepted, verify the JWT token
  // The frontend sends the token when calling socket.connect()
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token; // Frontend sends: socket.auth = { token }

      if (!token) {
        // Allow connection without token for now (Phase 10 will handle this)
        // Some pages connect without being logged in
        return next();
      }

      // Verify the JWT token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');

      if (user) {
        socket.userId = user._id.toString(); // Attach user ID to socket
        socket.userRole = user.role;
      }

      next();
    } catch (error) {
      // Invalid token — still allow connection but without user data
      next();
    }
  });

  // ─── Connection Handler ───────────────────────────────────────────────────
  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id} | User: ${socket.userId || 'Guest'}`);

    // ─── Customer joins their order tracking room ─────────────────────────
    // When a customer opens their Order Status page, they join a room
    // named after the order ID. Status updates will be sent to this room.
    socket.on('join-order', (orderId) => {
      if (!orderId) return;
      socket.join(`order-${orderId}`);
      console.log(`📦 Socket ${socket.id} joined order room: order-${orderId}`);
    });

    // ─── Restaurant owner joins their restaurant room ──────────────────────
    // When an owner opens their dashboard, they join a room
    // named after their restaurant ID. New orders are sent to this room.
    socket.on('join-restaurant', (restaurantId) => {
      if (!restaurantId) return;
      socket.join(`restaurant-${restaurantId}`);
      console.log(`🏪 Socket ${socket.id} joined restaurant room: restaurant-${restaurantId}`);
    });

    // ─── Leave rooms when needed ──────────────────────────────────────────
    socket.on('leave-order', (orderId) => {
      socket.leave(`order-${orderId}`);
    });

    socket.on('leave-restaurant', (restaurantId) => {
      socket.leave(`restaurant-${restaurantId}`);
    });

    // ─── Disconnect ───────────────────────────────────────────────────────
    socket.on('disconnect', () => {
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });
};

module.exports = socketHandler;
