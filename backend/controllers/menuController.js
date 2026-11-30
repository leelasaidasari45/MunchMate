const Menu = require('../models/Menu');
const Restaurant = require('../models/Restaurant');

// ─── Helper: Verify that the logged-in owner actually owns this restaurant ────
// We call this inside every protected menu operation
const verifyOwnership = async (restaurantId, userId) => {
  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant) return { error: 'Restaurant not found', status: 404 };
  if (restaurant.owner.toString() !== userId.toString()) {
    return { error: 'Access denied. You can only manage your own restaurant menu.', status: 403 };
  }
  return { restaurant }; // No error — ownership confirmed
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/menu/:restaurantId
// @access  Public
// @desc    Get all menu items for a restaurant (grouped by category on frontend)
// ─────────────────────────────────────────────────────────────────────────────
const getMenuByRestaurant = async (req, res) => {
  try {
    const { restaurantId } = req.params;

    // Optionally filter by category (e.g., ?category=Starters)
    const filter = { restaurant: restaurantId };
    if (req.query.category) {
      filter.category = req.query.category;
    }

    // Find all menu items for this restaurant, sorted by category then name
    const menuItems = await Menu.find(filter).sort({ category: 1, foodName: 1 });

    // Also collect unique category names (used to render tab filters on frontend)
    const categories = [...new Set(menuItems.map((item) => item.category))];

    res.status(200).json({
      count: menuItems.length,
      categories,     // e.g., ["Starters", "Main Course", "Biryani", "Desserts"]
      menuItems,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid restaurant ID' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   POST /api/menu/:restaurantId
// @access  Protected — Restaurant Owner only (must own this restaurant)
// @desc    Add a new food item to the restaurant's menu
//          Food image is uploaded to Cloudinary via Multer middleware BEFORE this runs
// ─────────────────────────────────────────────────────────────────────────────
const addMenuItem = async (req, res) => {
  try {
    const { restaurantId } = req.params;

    // 1. Verify ownership before doing anything else
    const { error, status } = await verifyOwnership(restaurantId, req.user._id);
    if (error) return res.status(status).json({ message: error });

    // 2. Extract fields from request body
    const { foodName, description, price, category, foodType, isAvailable } = req.body;

    // 3. Validate required fields
    if (!foodName || !price || !category) {
      return res.status(400).json({ message: 'Food name, price, and category are required' });
    }

    // 4. Validate price is a positive number
    if (isNaN(price) || Number(price) <= 0) {
      return res.status(400).json({ message: 'Price must be a valid positive number' });
    }

    // 5. Get the uploaded food image URL (from Cloudinary via Multer)
    //    req.file is used when uploading a single file (.single() in route)
    let imageUrl = '';
    if (req.file) {
      imageUrl = req.file.path; // Cloudinary URL is in .path
    }

    // 6. Create the menu item in MongoDB
    const menuItem = await Menu.create({
      restaurant: restaurantId,
      foodName: foodName.trim(),
      description: description ? description.trim() : '',
      price: Number(price),
      image: imageUrl,
      category: category.trim(),
      foodType: foodType === 'non-veg' ? 'non-veg' : 'veg', // Default to veg if not specified
      isAvailable: isAvailable !== 'false' && isAvailable !== false, // Default to available
    });

    res.status(201).json({
      message: 'Menu item added successfully',
      menuItem,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   PUT /api/menu/:id
// @access  Protected — Restaurant Owner only (must own this restaurant)
// @desc    Update a food item's details and/or image
// ─────────────────────────────────────────────────────────────────────────────
const updateMenuItem = async (req, res) => {
  try {
    // 1. Find the menu item
    const menuItem = await Menu.findById(req.params.id);
    if (!menuItem) {
      return res.status(404).json({ message: 'Menu item not found' });
    }

    // 2. Verify ownership — the owner must own the restaurant this item belongs to
    const { error, status } = await verifyOwnership(menuItem.restaurant, req.user._id);
    if (error) return res.status(status).json({ message: error });

    // 3. Extract fields to update
    const { foodName, description, price, category, foodType, isAvailable } = req.body;

    // 4. Validate price if provided
    if (price !== undefined && (isNaN(price) || Number(price) <= 0)) {
      return res.status(400).json({ message: 'Price must be a valid positive number' });
    }

    // 5. Update image if a new one was uploaded
    if (req.file) {
      menuItem.image = req.file.path;
    }

    // 6. Update only fields that were sent
    if (foodName)    menuItem.foodName    = foodName.trim();
    if (description) menuItem.description = description.trim();
    if (price)       menuItem.price       = Number(price);
    if (category)    menuItem.category    = category.trim();
    if (foodType)    menuItem.foodType    = foodType;

    // isAvailable can be false, so check explicitly
    if (isAvailable !== undefined) {
      menuItem.isAvailable = isAvailable === 'true' || isAvailable === true;
    }

    // 7. Save the updated item
    const updatedItem = await menuItem.save();

    res.status(200).json({
      message: 'Menu item updated successfully',
      menuItem: updatedItem,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid menu item ID' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   DELETE /api/menu/:id
// @access  Protected — Restaurant Owner only
// @desc    Permanently delete a food item from the menu
// ─────────────────────────────────────────────────────────────────────────────
const deleteMenuItem = async (req, res) => {
  try {
    const menuItem = await Menu.findById(req.params.id);
    if (!menuItem) {
      return res.status(404).json({ message: 'Menu item not found' });
    }

    // Verify ownership
    const { error, status } = await verifyOwnership(menuItem.restaurant, req.user._id);
    if (error) return res.status(status).json({ message: error });

    // Delete the item from MongoDB
    await Menu.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: 'Menu item deleted successfully' });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid menu item ID' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   PUT /api/menu/:id/toggle
// @access  Protected — Restaurant Owner only
// @desc    Quickly toggle a menu item available/unavailable (e.g., "sold out today")
// ─────────────────────────────────────────────────────────────────────────────
const toggleMenuItemAvailability = async (req, res) => {
  try {
    const menuItem = await Menu.findById(req.params.id);
    if (!menuItem) {
      return res.status(404).json({ message: 'Menu item not found' });
    }

    // Verify ownership
    const { error, status } = await verifyOwnership(menuItem.restaurant, req.user._id);
    if (error) return res.status(status).json({ message: error });

    // Flip the availability
    menuItem.isAvailable = !menuItem.isAvailable;
    await menuItem.save();

    res.status(200).json({
      message: `${menuItem.foodName} is now ${menuItem.isAvailable ? 'Available' : 'Unavailable'}`,
      isAvailable: menuItem.isAvailable,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getMenuByRestaurant,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
  toggleMenuItemAvailability,
};
