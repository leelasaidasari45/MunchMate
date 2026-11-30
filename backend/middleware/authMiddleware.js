const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware to protect routes — checks if the user is logged in
// Usage: add "protect" to any route that needs authentication
const protect = async (req, res, next) => {
  let token;

  // JWT is sent in the Authorization header as: "Bearer <token>"
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Extract the token from the header
      token = req.headers.authorization.split(' ')[1];

      // Verify the token using our secret key
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Find the user by ID stored in the token (exclude password from result)
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({ message: 'User not found' });
      }

      next(); // Token is valid — continue to the actual route handler
    } catch (error) {
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }
};

// Middleware to restrict routes to restaurant owners only
// Always use AFTER "protect" middleware
const isRestaurantOwner = (req, res, next) => {
  if (req.user && req.user.role === 'restaurantOwner') {
    next();
  } else {
    res.status(403).json({ message: 'Access denied. Restaurant owners only.' });
  }
};

// Middleware to restrict routes to customers only
const isCustomer = (req, res, next) => {
  if (req.user && req.user.role === 'customer') {
    next();
  } else {
    res.status(403).json({ message: 'Access denied. Customers only.' });
  }
};

// Middleware to check if the restaurant owner has completed their restaurant setup
// Use this AFTER protect + isRestaurantOwner on dashboard routes
const checkSetupComplete = async (req, res, next) => {
  try {
    const Restaurant = require('../models/Restaurant');
    const restaurant = await Restaurant.findOne({ owner: req.user._id });

    if (!restaurant || !restaurant.isSetupComplete) {
      return res.status(403).json({
        message: 'Please complete your restaurant setup before accessing the dashboard.',
        isSetupComplete: false,
      });
    }

    // Attach restaurant to request so controllers don't need to fetch it again
    req.restaurant = restaurant;
    next();
  } catch (error) {
    res.status(500).json({ message: 'Server error checking setup status', error: error.message });
  }
};

module.exports = { protect, isRestaurantOwner, isCustomer, checkSetupComplete };

