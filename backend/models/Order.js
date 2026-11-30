const mongoose = require('mongoose');

// Sub-schema for individual food items inside an order
// We store a SNAPSHOT of name and price so historical orders stay accurate
// even if the restaurant later changes its menu
const orderItemSchema = new mongoose.Schema({
  menuItem: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Menu',
  },
  foodName: { type: String, required: true },  // Snapshot of the name at order time
  quantity: { type: Number, required: true, min: 1 },
  price: { type: Number, required: true },     // Snapshot of the price at order time
});

const orderSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: true,
    },
    items: [orderItemSchema],

    // Date the customer plans to visit e.g. "2025-01-20"
    bookingDate: {
      type: Date,
      required: true,
    },
    // Time the customer plans to arrive e.g. "19:00"
    arrivalTime: {
      type: String,
      required: true,
    },
    guestCount: {
      type: Number,
      required: true,
      min: 1,
    },
    table: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Table',
      required: true,
    },
    // Time when kitchen should START preparing the food
    // = arrivalTime - restaurant.preparationTime
    preparationStartTime: {
      type: String,
    },

    // All amounts are in Indian Rupees
    totalAmount: {
      type: Number,
      required: true,
    },
    advanceAmount: {
      type: Number,  // 50% of totalAmount — paid online
      required: true,
    },
    remainingAmount: {
      type: Number,  // 50% of totalAmount — paid at restaurant
      required: true,
    },

    // Payment tracking
    advancePaymentStatus: {
      type: String,
      enum: ['Pending', 'Paid', 'Failed', 'Refunded'],
      default: 'Pending',
    },
    remainingPaymentStatus: {
      type: String,
      enum: ['Pending', 'Paid'],
      default: 'Pending',
    },
    refundStatus: {
      type: String,
      enum: ['None', 'Requested', 'Refunded'],
      default: 'None',
    },
    paymentMethod: {
      type: String,
      enum: ['Dummy Payment', 'UPI', 'Card', 'Net Banking'],
      default: 'Dummy Payment',
    },

    // Order lifecycle status
    orderStatus: {
      type: String,
      enum: ['Confirmed', 'Scheduled', 'Preparing', 'Ready', 'Completed', 'Cancelled', 'No-show'],
      default: 'Confirmed',
    },

    cancellationReason: {
      type: String,
      default: '',
    },
    noShowAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

const Order = mongoose.model('Order', orderSchema);
module.exports = Order;

