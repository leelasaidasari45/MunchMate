require('dotenv').config();
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// Configure Cloudinary with credentials from .env
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Storage for restaurant logos and cover images
const restaurantImageStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'munchmate/restaurants', // Images saved in this Cloudinary folder
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 1200, height: 800, crop: 'limit' }], // Resize large images
  },
});

// Storage for food item images
const foodImageStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'munchmate/food',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 600, height: 600, crop: 'limit' }],
  },
});

// Multer upload handlers — these will be used in routes
const uploadRestaurantImages = multer({ storage: restaurantImageStorage });
const uploadFoodImage = multer({ storage: foodImageStorage });

module.exports = { cloudinary, uploadRestaurantImages, uploadFoodImage };

