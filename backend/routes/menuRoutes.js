const express = require('express');
const router = express.Router();

const {
  getMenuByRestaurant,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
  toggleMenuItemAvailability,
} = require('../controllers/menuController');

const { protect, isRestaurantOwner } = require('../middleware/authMiddleware');
const { uploadFoodImage } = require('../config/cloudinary');

// ─── Public Routes ────────────────────────────────────────────────────────────

// GET /api/menu/:restaurantId
// Get all food items for a restaurant — used on the Restaurant Details page
// Optional: ?category=Starters to filter by category
router.get('/:restaurantId', getMenuByRestaurant);

// ─── Owner Protected Routes ───────────────────────────────────────────────────

// POST /api/menu/:restaurantId
// Add a new food item — uploadFoodImage.single('image') uploads the image first
router.post(
  '/:restaurantId',
  protect,
  isRestaurantOwner,
  uploadFoodImage.single('image'), // 'image' = the field name in the form
  addMenuItem
);

// PUT /api/menu/:id
// Update a food item (optionally upload a new image)
router.put(
  '/:id',
  protect,
  isRestaurantOwner,
  uploadFoodImage.single('image'),
  updateMenuItem
);

// DELETE /api/menu/:id
// Delete a food item permanently
router.delete('/:id', protect, isRestaurantOwner, deleteMenuItem);

// PUT /api/menu/:id/toggle
// Quick toggle available / unavailable
router.put('/:id/toggle', protect, isRestaurantOwner, toggleMenuItemAvailability);

module.exports = router;
