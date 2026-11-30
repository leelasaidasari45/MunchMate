const express = require('express');
const router = express.Router();

const {
  getTablesByRestaurant,
  checkAvailableTables,
  addTable,
  updateTable,
  deleteTable,
} = require('../controllers/tableController');

const { protect, isRestaurantOwner } = require('../middleware/authMiddleware');

// ─── Public Routes ────────────────────────────────────────────────────────────

// GET /api/tables/:restaurantId
// Get all tables for a restaurant (shown in Table Management and Booking page)
router.get('/:restaurantId', getTablesByRestaurant);

// GET /api/tables/:restaurantId/available
// Get available tables for a specific date + time + guest count
// Required query params: ?bookingDate=2025-01-20&arrivalTime=19:00&guestCount=2
// IMPORTANT: This route must be BEFORE /:id routes to avoid "available" being treated as an ID
router.get('/:restaurantId/available', checkAvailableTables);

// ─── Owner Protected Routes ───────────────────────────────────────────────────

// POST /api/tables/:restaurantId
// Add a new table to the restaurant
router.post('/:restaurantId', protect, isRestaurantOwner, addTable);

// PUT /api/tables/:id
// Update a table's details
router.put('/:id', protect, isRestaurantOwner, updateTable);

// DELETE /api/tables/:id
// Delete a table (blocked if it has upcoming bookings)
router.delete('/:id', protect, isRestaurantOwner, deleteTable);

module.exports = router;
