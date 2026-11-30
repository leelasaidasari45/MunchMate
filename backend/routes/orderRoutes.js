const express = require('express');
const router = express.Router();

const {
  createOrder,
  processPayment,
  getMyOrders,
  getOrderById,
  getRestaurantOrders,
  updateOrderStatus,
  cancelOrder,
  markNoShow,
  getAnalytics,
} = require('../controllers/orderController');

const { protect, isCustomer, isRestaurantOwner } = require('../middleware/authMiddleware');

// ─── IMPORTANT: Specific routes MUST come before /:id routes ─────────────────

// GET /api/orders/my-orders
// Customer gets all their own orders
router.get('/my-orders', protect, isCustomer, getMyOrders);

// GET /api/orders/restaurant/:restaurantId
// Owner gets all orders for their restaurant
// Optional: ?status=Scheduled&date=2025-01-20
router.get('/restaurant/:restaurantId', protect, isRestaurantOwner, getRestaurantOrders);

// GET /api/orders/restaurant/:restaurantId/analytics
// Owner gets analytics data for their restaurant dashboard
router.get('/restaurant/:restaurantId/analytics', protect, isRestaurantOwner, getAnalytics);

// ─── Order CRUD ───────────────────────────────────────────────────────────────

// POST /api/orders
// Customer creates a new order (most critical endpoint)
// Body: { restaurantId, items, bookingDate, arrivalTime, guestCount, tableId }
router.post('/', protect, isCustomer, createOrder);

// GET /api/orders/:id
// Get single order details — accessible by customer (own order) or owner
router.get('/:id', protect, getOrderById);

// POST /api/orders/:id/payment
// Customer processes advance payment (dummy)
router.post('/:id/payment', protect, isCustomer, processPayment);

// PUT /api/orders/:id/status
// Owner updates order status (Preparing, Ready, Completed etc.)
// Body: { status: "Preparing", cancellationReason: "..." }
router.put('/:id/status', protect, isRestaurantOwner, updateOrderStatus);

// PUT /api/orders/:id/cancel
// Customer cancels their order (only allowed before preparing)
// Body: { reason: "Changed my mind" }
router.put('/:id/cancel', protect, isCustomer, cancelOrder);

// PUT /api/orders/:id/no-show
// Owner marks order as no-show
router.put('/:id/no-show', protect, isRestaurantOwner, markNoShow);

module.exports = router;
