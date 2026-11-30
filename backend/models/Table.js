const mongoose = require('mongoose');

const tableSchema = new mongoose.Schema(
  {
    // Which restaurant this table belongs to
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: true,
    },
    // Unique table identifier for this restaurant e.g. T1, T2, T3
    tableNumber: {
      type: String,
      required: [true, 'Table number is required'],
      trim: true,
    },
    // How many people can sit at this table
    capacity: {
      type: Number,
      required: [true, 'Table capacity is required'],
      min: [1, 'Capacity must be at least 1'],
    },
    // If false, this table cannot be booked by customers
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const Table = mongoose.model('Table', tableSchema);
module.exports = Table;

