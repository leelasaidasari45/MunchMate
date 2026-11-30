const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema(
  {
    // The restaurant owner — links to a User with role "restaurantOwner"
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    restaurantName: {
      type: String,
      required: [true, 'Restaurant name is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    // Cloudinary image URLs — uploaded during setup
    logo: {
      type: String,
      default: '',
    },
    coverImage: {
      type: String,
      default: '',
    },
    // Array of cuisine types e.g. ["Indian", "Chinese", "Fast Food"]
    cuisine: {
      type: [String],
      default: [],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    mobile: {
      type: String,
      trim: true,
    },
    address: {
      type: String,
      trim: true,
    },
    city: {
      type: String,
      trim: true,
    },
    // Operating hours — stored as "HH:MM" strings e.g. "09:00", "22:00"
    openingTime: {
      type: String,
    },
    closingTime: {
      type: String,
    },
    // Days the restaurant is open e.g. ["Monday", "Tuesday", ...]
    operatingDays: {
      type: [String],
      default: [],
    },
    // Time in minutes to prepare food e.g. 30
    preparationTime: {
      type: Number,
      default: 30,
    },
    // How long each booking slot lasts in minutes e.g. 60
    bookingDuration: {
      type: Number,
      default: 60,
    },
    // Set to true only after the owner completes the full restaurant setup
    isSetupComplete: {
      type: Boolean,
      default: false,
    },
    // Owner can toggle this to temporarily close the restaurant
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const Restaurant = mongoose.model('Restaurant', restaurantSchema);
module.exports = Restaurant;

