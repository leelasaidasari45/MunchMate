const express = require('express');
const router = express.Router();

// Import controller functions
const {
  registerUser,
  loginUser,
  getMe,
  updateProfile,
  changePassword,
} = require('../controllers/authController');

// Import middleware to protect private routes
const { protect } = require('../middleware/authMiddleware');

// ─── Public Routes (no login required) ───────────────────────────────────────

// POST /api/auth/register — Create a new account
// Body: { name, email, mobile, password, confirmPassword, role }
router.post('/register', registerUser);

// POST /api/auth/login — Login with email + password
// Body: { email, password }
router.post('/login', loginUser);

// ─── Protected Routes (must be logged in) ─────────────────────────────────────

// GET /api/auth/me — Get current logged-in user's data
// Header required: Authorization: Bearer <token>
router.get('/me', protect, getMe);

// PUT /api/auth/update-profile — Update name and mobile
// Header required: Authorization: Bearer <token>
// Body: { name, mobile }
router.put('/update-profile', protect, updateProfile);

// PUT /api/auth/change-password — Change password
// Header required: Authorization: Bearer <token>
// Body: { currentPassword, newPassword, confirmNewPassword }
router.put('/change-password', protect, changePassword);

module.exports = router;
