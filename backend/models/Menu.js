const mongoose = require('mongoose');

const menuSchema = new mongoose.Schema(
  {
    // Which restaurant this food item belongs to
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: true,
    },
    foodName: {
      type: String,
      required: [true, 'Food name is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    // Price in Indian Rupees
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    // Cloudinary URL for the food image
    image: {
      type: String,
      default: '',
    },
    // Category like "Starters", "Main Course", "Biryani", "Desserts", "Drinks"
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    // Vegetarian or Non-Vegetarian indicator
    foodType: {
      type: String,
      enum: ['veg', 'non-veg'],
      default: 'veg',
    },
    // If false, the item will not be shown to customers
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const Menu = mongoose.model('Menu', menuSchema);
module.exports = Menu;

