const Table = require('../models/Table');
const Order = require('../models/Order');
const Restaurant = require('../models/Restaurant');

// ─── Helper: Convert "HH:MM" time string to total minutes ────────────────────
// Used for comparing time slots to detect booking overlaps
// Example: "19:30" → 19*60 + 30 = 1170 minutes
const timeToMinutes = (timeStr) => {
  if (!timeStr) return 0;
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
};

// ─── Helper: Check ownership ──────────────────────────────────────────────────
const verifyOwnership = async (restaurantId, userId) => {
  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant) return { error: 'Restaurant not found', status: 404 };
  if (restaurant.owner.toString() !== userId.toString()) {
    return { error: 'Access denied. You can only manage your own restaurant tables.', status: 403 };
  }
  return { restaurant };
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/tables/:restaurantId
// @access  Public
// @desc    Get all tables for a restaurant (used in Table Management dashboard)
// ─────────────────────────────────────────────────────────────────────────────
const getTablesByRestaurant = async (req, res) => {
  try {
    const tables = await Table.find({ restaurant: req.params.restaurantId }).sort({
      tableNumber: 1,
    });

    res.status(200).json({ count: tables.length, tables });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid restaurant ID' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/tables/:restaurantId/available
// @access  Public
// @desc    Get tables available for a specific date, time, and guest count
//          This is the CORE booking logic — prevents double booking
//
//          Query params required:
//            bookingDate  — "2025-01-20"
//            arrivalTime  — "19:00"
//            guestCount   — 2
// ─────────────────────────────────────────────────────────────────────────────
const checkAvailableTables = async (req, res) => {
  try {
    const { restaurantId } = req.params;
    const { bookingDate, arrivalTime, guestCount } = req.query;

    // 1. Validate required query params
    if (!bookingDate || !arrivalTime || !guestCount) {
      return res.status(400).json({
        message: 'Please provide bookingDate, arrivalTime, and guestCount',
      });
    }

    const guests = Number(guestCount);
    if (isNaN(guests) || guests < 1) {
      return res.status(400).json({ message: 'guestCount must be a positive number' });
    }

    // 2. Get the restaurant to find bookingDuration (how long each slot lasts)
    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    // 3. Calculate the requested time slot in minutes
    //    If arrival = 19:00 and bookingDuration = 60 min:
    //    → Slot: 19:00 → 20:00 (1140 minutes → 1200 minutes)
    const requestedStart = timeToMinutes(arrivalTime);
    const requestedEnd = requestedStart + restaurant.bookingDuration;

    // 4. Get ALL active tables for this restaurant that have enough capacity
    const allTables = await Table.find({
      restaurant: restaurantId,
      isActive: true,
      capacity: { $gte: guests }, // Only tables that fit the number of guests
    });

    if (allTables.length === 0) {
      return res.status(200).json({
        message: 'No tables available with the required capacity',
        availableTables: [],
      });
    }

    // 5. Find ALL existing ACTIVE orders for this restaurant on the same booking date
    //    "Active" means the order is not Cancelled or No-show
    const existingOrders = await Order.find({
      restaurant: restaurantId,
      bookingDate: {
        // Match the entire day — from midnight to midnight of the booking date
        $gte: new Date(new Date(bookingDate).setHours(0, 0, 0, 0)),
        $lte: new Date(new Date(bookingDate).setHours(23, 59, 59, 999)),
      },
      orderStatus: { $nin: ['Cancelled', 'No-show'] }, // Exclude cancelled/no-show orders
    }).select('table arrivalTime'); // Only fetch what we need for the overlap check

    // 6. Find which tables are ALREADY BOOKED during the requested time slot
    //    Two time slots overlap if: start1 < end2 AND end1 > start2
    const bookedTableIds = new Set(); // A Set stores unique values only

    existingOrders.forEach((order) => {
      const orderStart = timeToMinutes(order.arrivalTime);
      const orderEnd = orderStart + restaurant.bookingDuration;

      // Check if the requested slot overlaps with this existing order's slot
      const isOverlapping = requestedStart < orderEnd && requestedEnd > orderStart;

      if (isOverlapping) {
        // This table is busy during the requested time — add its ID to the blocked set
        bookedTableIds.add(order.table.toString());
      }
    });

    // 7. Filter: return only tables that are NOT in the booked set
    const availableTables = allTables.filter(
      (table) => !bookedTableIds.has(table._id.toString())
    );

    res.status(200).json({
      count: availableTables.length,
      bookingDate,
      arrivalTime,
      guestCount: guests,
      bookingDuration: restaurant.bookingDuration,
      availableTables,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid restaurant ID' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   POST /api/tables/:restaurantId
// @access  Protected — Restaurant Owner only
// @desc    Add a new table to the restaurant
// ─────────────────────────────────────────────────────────────────────────────
const addTable = async (req, res) => {
  try {
    const { restaurantId } = req.params;

    // Verify ownership
    const { error, status } = await verifyOwnership(restaurantId, req.user._id);
    if (error) return res.status(status).json({ message: error });

    const { tableNumber, capacity } = req.body;

    // Validate required fields
    if (!tableNumber || !capacity) {
      return res.status(400).json({ message: 'Table number and capacity are required' });
    }

    if (isNaN(capacity) || Number(capacity) < 1) {
      return res.status(400).json({ message: 'Capacity must be a positive number' });
    }

    // Check if a table with this number already exists in this restaurant
    const existingTable = await Table.findOne({
      restaurant: restaurantId,
      tableNumber: tableNumber.trim(),
    });

    if (existingTable) {
      return res.status(400).json({
        message: `Table number "${tableNumber}" already exists. Please use a different number.`,
      });
    }

    // Create the table
    const table = await Table.create({
      restaurant: restaurantId,
      tableNumber: tableNumber.trim(),
      capacity: Number(capacity),
      isActive: true,
    });

    res.status(201).json({ message: 'Table added successfully', table });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   PUT /api/tables/:id
// @access  Protected — Restaurant Owner only
// @desc    Update a table's number, capacity, or active status
// ─────────────────────────────────────────────────────────────────────────────
const updateTable = async (req, res) => {
  try {
    const table = await Table.findById(req.params.id);
    if (!table) {
      return res.status(404).json({ message: 'Table not found' });
    }

    // Verify ownership
    const { error, status } = await verifyOwnership(table.restaurant, req.user._id);
    if (error) return res.status(status).json({ message: error });

    const { tableNumber, capacity, isActive } = req.body;

    if (capacity !== undefined && (isNaN(capacity) || Number(capacity) < 1)) {
      return res.status(400).json({ message: 'Capacity must be a positive number' });
    }

    if (tableNumber)     table.tableNumber = tableNumber.trim();
    if (capacity)        table.capacity    = Number(capacity);
    if (isActive !== undefined) {
      table.isActive = isActive === 'true' || isActive === true;
    }

    const updatedTable = await table.save();
    res.status(200).json({ message: 'Table updated successfully', table: updatedTable });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid table ID' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   DELETE /api/tables/:id
// @access  Protected — Restaurant Owner only
// @desc    Delete a table permanently
// ─────────────────────────────────────────────────────────────────────────────
const deleteTable = async (req, res) => {
  try {
    const table = await Table.findById(req.params.id);
    if (!table) {
      return res.status(404).json({ message: 'Table not found' });
    }

    // Verify ownership
    const { error, status } = await verifyOwnership(table.restaurant, req.user._id);
    if (error) return res.status(status).json({ message: error });

    // Safety check: don't allow deleting a table that has future bookings
    const futureOrders = await Order.findOne({
      table: req.params.id,
      bookingDate: { $gte: new Date() },
      orderStatus: { $nin: ['Cancelled', 'No-show', 'Completed'] },
    });

    if (futureOrders) {
      return res.status(400).json({
        message: 'Cannot delete this table — it has upcoming bookings. Disable it instead.',
      });
    }

    await Table.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Table deleted successfully' });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid table ID' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getTablesByRestaurant,
  checkAvailableTables,
  addTable,
  updateTable,
  deleteTable,
};
