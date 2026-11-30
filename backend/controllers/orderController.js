const Order = require('../models/Order');
const Menu = require('../models/Menu');
const Table = require('../models/Table');
const Restaurant = require('../models/Restaurant');
const { getIO } = require('../socket/socketInstance');

// ─── Helper: Convert "HH:MM" string to total minutes ─────────────────────────
const timeToMinutes = (timeStr) => {
  if (!timeStr) return 0;
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
};

// ─── Helper: Subtract minutes from "HH:MM" string ────────────────────────────
// Used to calculate preparation start time
// Example: calculatePrepStart("19:00", 30) → "18:30"
const calculatePrepStart = (arrivalTime, prepMinutes) => {
  const totalMins = timeToMinutes(arrivalTime) - prepMinutes;
  // Clamp to midnight if prep time goes negative
  const safeMins = Math.max(0, totalMins);
  const hours = Math.floor(safeMins / 60);
  const mins = safeMins % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
};

// ─── Helper: Emit socket event safely ─────────────────────────────────────────
const emitEvent = (room, event, data) => {
  const io = getIO();
  if (io) io.to(room).emit(event, data);
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   POST /api/orders
// @access  Protected — Customers only
// @desc    Create a new order with table booking and payment calculation
//          This is the most critical endpoint — validates everything on the backend
// ─────────────────────────────────────────────────────────────────────────────
const createOrder = async (req, res) => {
  try {
    const { restaurantId, items, bookingDate, arrivalTime, guestCount, tableId } = req.body;

    // ── 1. Validate all required fields ──────────────────────────────────────
    if (!restaurantId || !items || !items.length || !bookingDate || !arrivalTime || !guestCount || !tableId) {
      return res.status(400).json({ message: 'Please provide all required order details' });
    }

    const guests = Number(guestCount);
    if (isNaN(guests) || guests < 1) {
      return res.status(400).json({ message: 'Guest count must be at least 1' });
    }

    // ── 2. Validate the booking date is not in the past ───────────────────────
    const bookingDateObj = new Date(bookingDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (bookingDateObj < today) {
      return res.status(400).json({ message: 'Booking date cannot be in the past' });
    }

    // ── 3. Fetch restaurant and validate it's open ────────────────────────────
    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant || !restaurant.isSetupComplete) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }
    if (!restaurant.isAvailable) {
      return res.status(400).json({ message: 'This restaurant is currently not accepting orders' });
    }

    // ── 4. Validate arrival time is within operating hours ────────────────────
    const arrivalMins = timeToMinutes(arrivalTime);
    const openMins    = timeToMinutes(restaurant.openingTime);
    const closeMins   = timeToMinutes(restaurant.closingTime);

    if (arrivalMins < openMins || arrivalMins >= closeMins) {
      return res.status(400).json({
        message: `Arrival time must be between ${restaurant.openingTime} and ${restaurant.closingTime}`,
      });
    }

    // ── 5. Validate the selected table ────────────────────────────────────────
    const table = await Table.findOne({
      _id: tableId,
      restaurant: restaurantId,
      isActive: true,
    });
    if (!table) {
      return res.status(404).json({ message: 'Selected table not found or is inactive' });
    }
    if (table.capacity < guests) {
      return res.status(400).json({
        message: `Table ${table.tableNumber} seats only ${table.capacity} people. Please select a larger table.`,
      });
    }

    // ── 6. RE-CHECK table availability on the backend ────────────────────────
    //       Even though the frontend checked, we MUST check again here
    //       to prevent race conditions (two customers booking at the same time)
    const requestedStart = arrivalMins;
    const requestedEnd   = requestedStart + restaurant.bookingDuration;

    const conflictingOrder = await Order.findOne({
      restaurant: restaurantId,
      table: tableId,
      bookingDate: {
        $gte: new Date(new Date(bookingDate).setHours(0, 0, 0, 0)),
        $lte: new Date(new Date(bookingDate).setHours(23, 59, 59, 999)),
      },
      orderStatus: { $nin: ['Cancelled', 'No-show'] },
    });

    if (conflictingOrder) {
      // Check actual time overlap
      const existingStart = timeToMinutes(conflictingOrder.arrivalTime);
      const existingEnd   = existingStart + restaurant.bookingDuration;
      const hasOverlap    = requestedStart < existingEnd && requestedEnd > existingStart;

      if (hasOverlap) {
        return res.status(409).json({
          message: 'This table is already booked for the selected time. Please choose another table or time.',
        });
      }
    }

    // ── 7. Fetch REAL prices from the database for each cart item ─────────────
    //       NEVER trust prices sent from the frontend — always recalculate
    const orderItems = [];
    let totalAmount = 0;

    for (const cartItem of items) {
      const targetItemId = cartItem.menuItemId || cartItem.menuItem || cartItem._id;
      if (!targetItemId || !cartItem.quantity || cartItem.quantity < 1) {
        return res.status(400).json({ message: 'Each item must have a menuItemId and quantity' });
      }

      // Fetch the actual menu item from MongoDB
      const menuItem = await Menu.findOne({
        _id: targetItemId,
        restaurant: restaurantId,
        isAvailable: true, // Reject unavailable items
      });

      if (!menuItem) {
        return res.status(400).json({
          message: `Menu item not found or unavailable. Please refresh your cart and try again.`,
        });
      }

      // Use the REAL price from DB, not from the frontend
      const itemSubtotal = menuItem.price * cartItem.quantity;
      totalAmount += itemSubtotal;

      // Store a SNAPSHOT of name and price — this protects order history accuracy
      // If the restaurant later changes their menu prices, old orders still show the
      // price the customer actually paid
      orderItems.push({
        menuItem: menuItem._id,
        foodName: menuItem.foodName,  // snapshot
        quantity: cartItem.quantity,
        price: menuItem.price,        // snapshot — REAL backend price
      });
    }

    // ── 8. Calculate payment amounts ──────────────────────────────────────────
    const advanceAmount   = Math.round(totalAmount * 0.5);  // 50% paid now
    const remainingAmount = totalAmount - advanceAmount;    // 50% paid at restaurant

    // ── 9. Calculate preparation start time ──────────────────────────────────
    //       If arrival = 19:00 and prepTime = 30 min → kitchen starts at 18:30
    const preparationStartTime = calculatePrepStart(arrivalTime, restaurant.preparationTime);

    // ── 10. Create the order in MongoDB ───────────────────────────────────────
    const order = await Order.create({
      customer: req.user._id,
      restaurant: restaurantId,
      items: orderItems,
      bookingDate: bookingDateObj,
      arrivalTime,
      guestCount: guests,
      table: tableId,
      preparationStartTime,
      totalAmount,
      advanceAmount,
      remainingAmount,
      advancePaymentStatus: 'Pending',
      remainingPaymentStatus: 'Pending',
      refundStatus: 'None',
      orderStatus: 'Confirmed', // Starts as Confirmed, moves to Scheduled after payment
    });

    // Populate table and restaurant info for the response
    await order.populate('table', 'tableNumber capacity');
    await order.populate('restaurant', 'restaurantName address city');

    // ── 11. Notify restaurant in real-time via Socket.IO ──────────────────────
    emitEvent(`restaurant-${restaurantId}`, 'new-order', {
      orderId: order._id,
      customerName: req.user.name,
      arrivalTime,
      bookingDate,
      totalAmount,
      itemCount: orderItems.length,
    });

    res.status(201).json({
      message: 'Order created successfully! Please complete the advance payment.',
      order,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid ID format in request' });
    }
    res.status(500).json({ message: 'Server error creating order', error: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   POST /api/orders/:id/payment
// @access  Protected — Customers only
// @desc    Process the dummy advance payment for an order
//          Changes status from Confirmed → Scheduled after successful payment
// ─────────────────────────────────────────────────────────────────────────────
const processPayment = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) return res.status(404).json({ message: 'Order not found' });

    // Only the customer who placed the order can pay
    if (order.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Can only pay if payment is still pending
    if (order.advancePaymentStatus !== 'Pending') {
      return res.status(400).json({ message: 'Payment has already been processed for this order' });
    }

    // Can only pay if order is in Confirmed status
    if (order.orderStatus !== 'Confirmed') {
      return res.status(400).json({ message: 'This order is not eligible for payment' });
    }

    const { paymentMethod } = req.body;

    // Validate payment method
    const validMethods = ['Dummy Payment', 'UPI', 'Card', 'Net Banking'];
    const method = validMethods.includes(paymentMethod) ? paymentMethod : 'Dummy Payment';

    // ── Simulate payment processing ───────────────────────────────────────────
    // In a real app, this would call a payment gateway API (Razorpay, Stripe etc.)
    // For now we always succeed — this is the dummy payment flow
    const paymentSucceeded = true; // Always true for demo

    if (!paymentSucceeded) {
      order.advancePaymentStatus = 'Failed';
      await order.save();
      return res.status(400).json({ message: 'Payment failed. Please try again.' });
    }

    // ── Update order after successful payment ─────────────────────────────────
    order.advancePaymentStatus = 'Paid';
    order.paymentMethod = method;
    order.orderStatus = 'Scheduled'; // Order moves to Scheduled after payment
    await order.save();

    await order.populate('table', 'tableNumber capacity');
    await order.populate('restaurant', 'restaurantName address');

    // Notify the restaurant of the confirmed + paid order
    emitEvent(`restaurant-${order.restaurant._id}`, 'order-updated', {
      orderId: order._id,
      orderStatus: 'Scheduled',
      message: 'Customer has completed advance payment',
    });

    res.status(200).json({
      message: 'Payment successful! Your table and food are confirmed.',
      order,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error processing payment', error: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/orders/my-orders
// @access  Protected — Customers only
// @desc    Get all orders placed by the logged-in customer
// ─────────────────────────────────────────────────────────────────────────────
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id })
      .populate('restaurant', 'restaurantName city coverImage')
      .populate('table', 'tableNumber capacity')
      .sort({ createdAt: -1 }); // Most recent first

    res.status(200).json({ count: orders.length, orders });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/orders/:id
// @access  Protected — Customer (own order) or Restaurant Owner (their restaurant)
// @desc    Get full details of a single order
// ─────────────────────────────────────────────────────────────────────────────
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('restaurant', 'restaurantName address city mobile coverImage openingTime closingTime')
      .populate('table', 'tableNumber capacity')
      .populate('customer', 'name email mobile');

    if (!order) return res.status(404).json({ message: 'Order not found' });

    // Authorization check: either the customer or the restaurant owner can view this order
    const isCustomer = order.customer._id.toString() === req.user._id.toString();

    // Check if logged-in user is the owner of this restaurant
    const restaurant = await Restaurant.findById(order.restaurant._id);
    const isOwner = restaurant && restaurant.owner.toString() === req.user._id.toString();

    if (!isCustomer && !isOwner) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.status(200).json(order);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid order ID' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/orders/restaurant/:restaurantId
// @access  Protected — Restaurant Owner only (must own this restaurant)
// @desc    Get all orders for a restaurant — used in the owner dashboard
//          Optional filters: ?status=Scheduled&date=2025-01-20
// ─────────────────────────────────────────────────────────────────────────────
const getRestaurantOrders = async (req, res) => {
  try {
    const { restaurantId } = req.params;

    // Verify this owner owns this restaurant
    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
    if (restaurant.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Build filter from query params
    const filter = { restaurant: restaurantId };

    if (req.query.status) {
      filter.orderStatus = req.query.status;
    }

    if (req.query.date) {
      const filterDate = new Date(req.query.date);
      filter.bookingDate = {
        $gte: new Date(filterDate.setHours(0, 0, 0, 0)),
        $lte: new Date(filterDate.setHours(23, 59, 59, 999)),
      };
    }

    const orders = await Order.find(filter)
      .populate('customer', 'name email mobile')
      .populate('table', 'tableNumber capacity')
      .sort({ bookingDate: 1, arrivalTime: 1 }); // Sort by date and arrival time

    res.status(200).json({ count: orders.length, orders });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   PUT /api/orders/:id/status
// @access  Protected — Restaurant Owner only
// @desc    Update order status (Preparing → Ready → Completed etc.)
//          Sends real-time update to the customer via Socket.IO
// ─────────────────────────────────────────────────────────────────────────────
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    // Define valid status values
    const validStatuses = ['Confirmed', 'Scheduled', 'Preparing', 'Ready', 'Completed', 'Cancelled', 'No-show'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
    }

    const order = await Order.findById(req.params.id).populate('restaurant', 'owner restaurantName');
    if (!order) return res.status(404).json({ message: 'Order not found' });

    // Verify the owner owns this restaurant
    if (order.restaurant.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // ── Validate status transitions ───────────────────────────────────────────
    // Prevent illegal jumps like going from "Ready" back to "Confirmed"
    const currentStatus = order.orderStatus;
    const allowedTransitions = {
      Confirmed:  ['Scheduled', 'Cancelled'],
      Scheduled:  ['Preparing', 'Cancelled', 'No-show'],
      Preparing:  ['Ready', 'Cancelled'],
      Ready:      ['Completed', 'No-show'],
      Completed:  [],           // Terminal state — no transitions allowed
      Cancelled:  [],           // Terminal state
      'No-show':  [],           // Terminal state
    };

    if (!allowedTransitions[currentStatus].includes(status)) {
      return res.status(400).json({
        message: `Cannot change status from "${currentStatus}" to "${status}"`,
      });
    }

    // ── Handle No-show ────────────────────────────────────────────────────────
    if (status === 'No-show') {
      order.noShowAt = new Date();
    }

    // ── Handle Cancellation by owner ─────────────────────────────────────────
    if (status === 'Cancelled') {
      const { cancellationReason } = req.body;
      order.cancellationReason = cancellationReason || 'Cancelled by restaurant';
      // If customer had paid, mark for refund
      if (order.advancePaymentStatus === 'Paid') {
        order.refundStatus = 'Requested';
      }
    }

    // ── Handle Completion — mark remaining payment as due ─────────────────────
    if (status === 'Completed') {
      order.remainingPaymentStatus = 'Paid'; // Assume paid at restaurant
    }

    // Update the status
    order.orderStatus = status;
    await order.save();

    // ── 🔴 Real-time notification to the CUSTOMER ─────────────────────────────
    // Emit to the customer's order room so their status page updates live
    emitEvent(`order-${order._id}`, 'order-status-updated', {
      orderId: order._id,
      orderStatus: status,
      message: getStatusMessage(status),
      updatedAt: new Date(),
    });

    // Also notify the restaurant room (for other dashboard views)
    emitEvent(`restaurant-${order.restaurant._id}`, 'order-updated', {
      orderId: order._id,
      orderStatus: status,
    });

    res.status(200).json({
      message: `Order status updated to "${status}"`,
      order,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   PUT /api/orders/:id/cancel
// @access  Protected — Customers only
// @desc    Customer cancels their own order (only before preparation starts)
// ─────────────────────────────────────────────────────────────────────────────
const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    // Only the customer who placed the order can cancel it
    if (order.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Customers can only cancel if the order hasn't started preparing
    const cancellableStatuses = ['Confirmed', 'Scheduled'];
    if (!cancellableStatuses.includes(order.orderStatus)) {
      return res.status(400).json({
        message: `Cannot cancel an order that is "${order.orderStatus}". Please contact the restaurant.`,
      });
    }

    // Update the order
    order.orderStatus = 'Cancelled';
    order.cancellationReason = req.body.reason || 'Cancelled by customer';

    // Handle refund if payment was already made
    if (order.advancePaymentStatus === 'Paid') {
      order.refundStatus = 'Requested';
    }

    await order.save();

    // Notify the restaurant about the cancellation
    emitEvent(`restaurant-${order.restaurant}`, 'order-updated', {
      orderId: order._id,
      orderStatus: 'Cancelled',
      message: 'Customer cancelled their order',
    });

    res.status(200).json({
      message: 'Order cancelled successfully',
      refundStatus: order.refundStatus,
      order,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   PUT /api/orders/:id/no-show
// @access  Protected — Restaurant Owner only
// @desc    Mark an order as No-show if customer didn't arrive
// ─────────────────────────────────────────────────────────────────────────────
const markNoShow = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('restaurant', 'owner');
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (order.restaurant.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const noShowAllowed = ['Scheduled', 'Ready'];
    if (!noShowAllowed.includes(order.orderStatus)) {
      return res.status(400).json({
        message: `Cannot mark as No-show when status is "${order.orderStatus}"`,
      });
    }

    order.orderStatus = 'No-show';
    order.noShowAt    = new Date();
    await order.save();

    // Notify the customer
    emitEvent(`order-${order._id}`, 'order-status-updated', {
      orderId: order._id,
      orderStatus: 'No-show',
      message: 'Your order has been marked as no-show.',
    });

    res.status(200).json({ message: 'Order marked as no-show', order });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/orders/restaurant/:restaurantId/analytics
// @access  Protected — Restaurant Owner only
// @desc    Get order analytics data for the dashboard charts
// ─────────────────────────────────────────────────────────────────────────────
const getAnalytics = async (req, res) => {
  try {
    const { restaurantId } = req.params;

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
    if (restaurant.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Date range: last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const allOrders = await Order.find({
      restaurant: restaurantId,
      createdAt: { $gte: sevenDaysAgo },
    });

    // ── Order status distribution ──────────────────────────────────────────────
    const statusCounts = {};
    allOrders.forEach((o) => {
      statusCounts[o.orderStatus] = (statusCounts[o.orderStatus] || 0) + 1;
    });

    // ── Daily orders and revenue (last 7 days) ─────────────────────────────────
    const dailyData = {};
    allOrders.forEach((o) => {
      const dateKey = new Date(o.bookingDate).toLocaleDateString('en-IN', {
        day: '2-digit', month: 'short',
      });
      if (!dailyData[dateKey]) dailyData[dateKey] = { orders: 0, revenue: 0 };
      dailyData[dateKey].orders += 1;
      if (o.advancePaymentStatus === 'Paid') {
        dailyData[dateKey].revenue += o.advanceAmount;
      }
    });

    const dailyChartData = Object.keys(dailyData).map((date) => ({
      date,
      orders: dailyData[date].orders,
      revenue: dailyData[date].revenue,
    }));

    // ── Popular food items ──────────────────────────────────────────────────────
    const itemCounts = {};
    allOrders.forEach((o) => {
      o.items.forEach((item) => {
        if (!itemCounts[item.foodName]) itemCounts[item.foodName] = 0;
        itemCounts[item.foodName] += item.quantity;
      });
    });
    const popularItems = Object.keys(itemCounts)
      .map((name) => ({ name, count: itemCounts[name] }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5); // Top 5

    // ── Summary numbers ────────────────────────────────────────────────────────
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayOrders = await Order.find({
      restaurant: restaurantId,
      bookingDate: { $gte: today },
    });

    const todayRevenue = todayOrders
      .filter((o) => o.advancePaymentStatus === 'Paid')
      .reduce((sum, o) => sum + o.advanceAmount, 0);

    const totalRevenue = allOrders
      .filter((o) => o.advancePaymentStatus === 'Paid')
      .reduce((sum, o) => sum + o.advanceAmount, 0);

    const avgPrepTime = restaurant.preparationTime;

    res.status(200).json({
      summary: {
        totalOrdersWeek: allOrders.length,
        todayOrderCount: todayOrders.length,
        todayRevenue,
        totalRevenueWeek: totalRevenue,
        avgPrepTime,
      },
      statusDistribution: statusCounts,
      dailyChartData,
      popularItems,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─── Helper: Friendly status messages sent to customer via Socket.IO ──────────
const getStatusMessage = (status) => {
  const messages = {
    Scheduled:  'Your order is confirmed and scheduled!',
    Preparing:  'The kitchen has started preparing your food!',
    Ready:      'Your food is ready! Please arrive at the restaurant.',
    Completed:  'Thank you for dining with us!',
    Cancelled:  'Your order has been cancelled.',
    'No-show':  'Your order was marked as no-show.',
  };
  return messages[status] || `Order status updated to ${status}`;
};

module.exports = {
  createOrder,
  processPayment,
  getMyOrders,
  getOrderById,
  getRestaurantOrders,
  updateOrderStatus,
  cancelOrder,
  markNoShow,
  getAnalytics,
};
