const Restaurant = require('../models/Restaurant');

// ─────────────────────────────────────────────────────────────────────────────
// @route   POST /api/restaurants/setup
// @access  Protected — Restaurant Owners only
// @desc    Create the restaurant profile after owner registers
//          Images (logo, coverImage) are uploaded to Cloudinary via Multer middleware
//          BEFORE this function runs — Multer attaches them to req.files
// ─────────────────────────────────────────────────────────────────────────────
const setupRestaurant = async (req, res) => {
  try {
    // 1. Check if this owner already has a restaurant
    //    One owner can only have ONE restaurant
    const existingRestaurant = await Restaurant.findOne({ owner: req.user._id });
    if (existingRestaurant) {
      return res.status(400).json({
        message: 'You have already set up a restaurant. Use the update endpoint to make changes.',
      });
    }

    // 2. Pull all text fields from the request body
    const {
      restaurantName,
      description,
      cuisine,          // sent as comma-separated string: "Indian,Chinese,Fast Food"
      email,
      mobile,
      address,
      city,
      openingTime,
      closingTime,
      operatingDays,    // sent as comma-separated: "Monday,Tuesday,Wednesday"
      preparationTime,
      bookingDuration,
    } = req.body;

    // 3. Validate required fields
    if (!restaurantName || !description || !address || !city || !openingTime || !closingTime) {
      return res.status(400).json({
        message: 'Please fill in all required fields: name, description, address, city, timings',
      });
    }

    // 4. Get image URLs from Cloudinary (if files were uploaded)
    //    Multer + cloudinary middleware puts uploaded files in req.files
    //    Each file gets a Cloudinary URL in req.files.fieldname[0].path
    let logoUrl = '';
    let coverImageUrl = '';

    if (req.files) {
      if (req.files.logo && req.files.logo[0]) {
        logoUrl = req.files.logo[0].path; // Cloudinary returns the URL in .path
      }
      if (req.files.coverImage && req.files.coverImage[0]) {
        coverImageUrl = req.files.coverImage[0].path;
      }
    }

    // 5. Convert comma-separated strings to arrays
    //    Frontend sends "Indian,Chinese" → we store ["Indian", "Chinese"]
    const cuisineArray = cuisine
      ? cuisine.split(',').map((c) => c.trim()).filter(Boolean)
      : [];

    const operatingDaysArray = operatingDays
      ? operatingDays.split(',').map((d) => d.trim()).filter(Boolean)
      : ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    // 6. Create the restaurant in MongoDB
    const restaurant = await Restaurant.create({
      owner: req.user._id,       // Link to the owner's user account
      restaurantName: restaurantName.trim(),
      description: description.trim(),
      logo: logoUrl,
      coverImage: coverImageUrl,
      cuisine: cuisineArray,
      email: email ? email.trim().toLowerCase() : '',
      mobile: mobile ? mobile.trim() : '',
      address: address.trim(),
      city: city.trim(),
      openingTime,
      closingTime,
      operatingDays: operatingDaysArray,
      preparationTime: preparationTime ? Number(preparationTime) : 30,
      bookingDuration: bookingDuration ? Number(bookingDuration) : 60,
      isSetupComplete: true,     // Mark setup as done after first save
      isAvailable: true,
    });

    res.status(201).json({
      message: 'Restaurant setup completed successfully!',
      restaurant,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during setup', error: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/restaurants/owner/my-restaurant
// @access  Protected — Restaurant Owners only
// @desc    Get the currently logged-in owner's restaurant data
// ─────────────────────────────────────────────────────────────────────────────
const getMyRestaurant = async (req, res) => {
  try {
    // Find the restaurant where the owner field matches the logged-in user
    const restaurant = await Restaurant.findOne({ owner: req.user._id }).populate(
      'owner',
      'name email mobile' // Only include these fields from the owner's User document
    );

    if (!restaurant) {
      return res.status(404).json({
        message: 'No restaurant found. Please complete your restaurant setup.',
        isSetupComplete: false,
      });
    }

    res.status(200).json(restaurant);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/restaurants
// @access  Public
// @desc    Get all restaurants with optional search and filter
//          Query params: search (name), cuisine (filter), city
// ─────────────────────────────────────────────────────────────────────────────
const getAllRestaurants = async (req, res) => {
  try {
    const { search, cuisine, city } = req.query;

    // Start with a base filter — only show restaurants that have completed setup
    let filter = { isSetupComplete: true };

    // If the customer is searching by name, do a case-insensitive search
    if (search) {
      filter.restaurantName = { $regex: search, $options: 'i' };
      // $regex allows partial matching (e.g., "food" matches "The Food House")
      // $options: 'i' makes it case-insensitive
    }

    // If filtering by cuisine type
    if (cuisine) {
      filter.cuisine = { $in: [cuisine] };
      // $in checks if the cuisine array contains the requested cuisine
    }

    // If filtering by city
    if (city) {
      filter.city = { $regex: city, $options: 'i' };
    }

    // Fetch matching restaurants, sorted by newest first
    const restaurants = await Restaurant.find(filter)
      .select('-__v')     // Remove the internal Mongoose version field
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: restaurants.length,
      restaurants,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/restaurants/:id
// @access  Public
// @desc    Get a single restaurant by its MongoDB ID (for the Restaurant Details page)
// ─────────────────────────────────────────────────────────────────────────────
const getRestaurantById = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id).populate(
      'owner',
      'name email mobile'
    );

    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    // Don't show restaurants that haven't completed setup
    if (!restaurant.isSetupComplete) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    res.status(200).json(restaurant);
  } catch (error) {
    // If the ID format is invalid, Mongoose throws a CastError
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid restaurant ID format' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   PUT /api/restaurants/:id
// @access  Protected — Restaurant Owners only (must own THIS restaurant)
// @desc    Update restaurant info, images, timings etc.
// ─────────────────────────────────────────────────────────────────────────────
const updateRestaurant = async (req, res) => {
  try {
    // 1. Find the restaurant
    const restaurant = await Restaurant.findById(req.params.id);

    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    // 2. OWNERSHIP CHECK — most important security step
    //    Convert both ObjectIDs to strings before comparing
    if (restaurant.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'Access denied. You can only update your own restaurant.',
      });
    }

    // 3. Extract updatable fields from body
    const {
      restaurantName,
      description,
      cuisine,
      email,
      mobile,
      address,
      city,
      openingTime,
      closingTime,
      operatingDays,
      preparationTime,
      bookingDuration,
      isAvailable,
    } = req.body;

    // 4. Handle new image uploads (if owner uploaded new images)
    if (req.files) {
      if (req.files.logo && req.files.logo[0]) {
        restaurant.logo = req.files.logo[0].path;
      }
      if (req.files.coverImage && req.files.coverImage[0]) {
        restaurant.coverImage = req.files.coverImage[0].path;
      }
    }

    // 5. Update each field only if it was sent in the request
    if (restaurantName)  restaurant.restaurantName  = restaurantName.trim();
    if (description)     restaurant.description     = description.trim();
    if (email)           restaurant.email           = email.trim().toLowerCase();
    if (mobile)          restaurant.mobile          = mobile.trim();
    if (address)         restaurant.address         = address.trim();
    if (city)            restaurant.city            = city.trim();
    if (openingTime)     restaurant.openingTime     = openingTime;
    if (closingTime)     restaurant.closingTime     = closingTime;
    if (preparationTime) restaurant.preparationTime = Number(preparationTime);
    if (bookingDuration) restaurant.bookingDuration = Number(bookingDuration);

    // isAvailable can be false, so check explicitly for undefined
    if (isAvailable !== undefined) {
      restaurant.isAvailable = isAvailable === 'true' || isAvailable === true;
    }

    // Handle arrays
    if (cuisine) {
      restaurant.cuisine = cuisine.split(',').map((c) => c.trim()).filter(Boolean);
    }
    if (operatingDays) {
      restaurant.operatingDays = operatingDays.split(',').map((d) => d.trim()).filter(Boolean);
    }

    // 6. Save the updated restaurant
    const updatedRestaurant = await restaurant.save();

    res.status(200).json({
      message: 'Restaurant updated successfully',
      restaurant: updatedRestaurant,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid restaurant ID' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   PUT /api/restaurants/:id/availability
// @access  Protected — Restaurant Owners only
// @desc    Quickly toggle restaurant open/closed without sending all fields
// ─────────────────────────────────────────────────────────────────────────────
const toggleAvailability = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);

    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    // Ownership check
    if (restaurant.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied. You can only manage your own restaurant.' });
    }

    // Flip the availability flag
    restaurant.isAvailable = !restaurant.isAvailable;
    await restaurant.save();

    res.status(200).json({
      message: `Restaurant is now ${restaurant.isAvailable ? 'Open' : 'Closed'}`,
      isAvailable: restaurant.isAvailable,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  setupRestaurant,
  getMyRestaurant,
  getAllRestaurants,
  getRestaurantById,
  updateRestaurant,
  toggleAvailability,
};
