const express = require('express');
const router = express.Router();

const {
  setupRestaurant,
  getMyRestaurant,
  getAllRestaurants,
  getRestaurantById,
  updateRestaurant,
  toggleAvailability,
} = require('../controllers/restaurantController');

const { protect, isRestaurantOwner } = require('../middleware/authMiddleware');
const { uploadRestaurantImages } = require('../config/cloudinary');

// ─── Public Routes (no login required) ───────────────────────────────────────

// GET /api/restaurants
// Returns all restaurants. Optional query params: ?search=pizza&cuisine=Indian&city=Bhopal
router.get('/', getAllRestaurants);

// GET /api/restaurants/:id
// Returns a single restaurant's full details (name, menu categories, hours, etc.)
// Note: this route must come AFTER /owner/my-restaurant to avoid "my-restaurant"
// being treated as a MongoDB ID
router.get('/:id', getRestaurantById);

// ─── Protected Owner Routes (must be logged in as restaurantOwner) ────────────

// GET /api/restaurants/owner/my-restaurant
// Returns the logged-in owner's restaurant — used in the dashboard
// IMPORTANT: This must come BEFORE /:id or Express will read "my-restaurant" as an ID
router.get('/owner/my-restaurant', protect, isRestaurantOwner, getMyRestaurant);

// POST /api/restaurants/setup
// Creates the restaurant for the first time after owner registers
// uploadRestaurantImages.fields([...]) runs first → uploads logo + coverImage to Cloudinary
// then req.files is available in the controller
router.post(
  '/setup',
  protect,
  isRestaurantOwner,
  uploadRestaurantImages.fields([
    { name: 'logo', maxCount: 1 },
    { name: 'coverImage', maxCount: 1 },
  ]),
  setupRestaurant
);

// PUT /api/restaurants/:id
// Update restaurant info and/or images
router.put(
  '/:id',
  protect,
  isRestaurantOwner,
  uploadRestaurantImages.fields([
    { name: 'logo', maxCount: 1 },
    { name: 'coverImage', maxCount: 1 },
  ]),
  updateRestaurant
);

// PUT /api/restaurants/:id/availability
// Quick toggle — open or close the restaurant
router.put('/:id/availability', protect, isRestaurantOwner, toggleAvailability);

module.exports = router;
