const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// ─────────────────────────────────────────────────────────────────────────────
// @route   POST /api/auth/register
// @access  Public
// @desc    Register a new user (customer or restaurant owner)
// ─────────────────────────────────────────────────────────────────────────────
const registerUser = async (req, res) => {
  try {
    // 1. Pull the fields out of the request body
    const { name, email, mobile, password, confirmPassword, role } = req.body;

    // 2. Check all required fields are present
    if (!name || !email || !mobile || !password || !confirmPassword) {
      return res.status(400).json({ message: 'Please fill in all required fields' });
    }

    // 3. Check passwords match (we also validate on frontend but NEVER trust frontend alone)
    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }

    // 4. Validate password length
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    // 5. Validate mobile number — must be 10 digits
    const mobileRegex = /^[0-9]{10}$/;
    if (!mobileRegex.test(mobile)) {
      return res.status(400).json({ message: 'Please enter a valid 10-digit mobile number' });
    }

    // 6. Check if a user with this email already exists
    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    // 7. Determine the role — only "customer" or "restaurantOwner" are valid
    // If the role sent is not one of these, default to "customer"
    const userRole = role === 'restaurantOwner' ? 'restaurantOwner' : 'customer';

    // 8. Create the user in MongoDB
    // NOTE: The password is NOT stored in plain text
    // The User model's pre-save hook automatically hashes it with bcrypt
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      mobile: mobile.trim(),
      password,
      role: userRole,
    });

    // 9. Generate a JWT token for the new user
    const token = generateToken(user._id);

    // 10. Send back the token and user info
    // We NEVER send the password back — not even the hashed version
    res.status(201).json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    // If MongoDB throws a duplicate key error (unique email), handle it nicely
    if (error.code === 11000) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }
    res.status(500).json({ message: 'Server error during registration', error: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   POST /api/auth/login
// @access  Public
// @desc    Login user and return JWT token
// ─────────────────────────────────────────────────────────────────────────────
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Validate fields
    if (!email || !password) {
      return res.status(400).json({ message: 'Please enter your email and password' });
    }

    // 2. Find the user by email in MongoDB
    // We use .select('+password') because password is NOT returned by default
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');

    if (!user) {
      // Don't say "email not found" — that tells hackers which emails exist
      // Always give a generic message
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // 3. Compare the entered password with the stored hashed password
    // matchPassword is a method we defined on the User model
    const isPasswordCorrect = await user.matchPassword(password);
    if (!isPasswordCorrect) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // 4. Password is correct — generate JWT token
    const token = generateToken(user._id);

    // 5. Send back token and user data
    res.status(200).json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during login', error: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/auth/me
// @access  Protected (requires JWT token)
// @desc    Get the currently logged-in user's data
// ─────────────────────────────────────────────────────────────────────────────
const getMe = async (req, res) => {
  try {
    // req.user is set by the authMiddleware (protect) BEFORE this function runs
    // The middleware already fetched the user from DB, so we just return it
    const user = req.user;

    res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      mobile: user.mobile,
      role: user.role,
      createdAt: user.createdAt,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   PUT /api/auth/update-profile
// @access  Protected
// @desc    Update the logged-in user's name and mobile number
// ─────────────────────────────────────────────────────────────────────────────
const updateProfile = async (req, res) => {
  try {
    const { name, mobile } = req.body;

    // Find user and update — req.user._id comes from the JWT token via authMiddleware
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update only the fields that were sent
    if (name)   user.name   = name.trim();
    if (mobile) {
      const mobileRegex = /^[0-9]{10}$/;
      if (!mobileRegex.test(mobile)) {
        return res.status(400).json({ message: 'Please enter a valid 10-digit mobile number' });
      }
      user.mobile = mobile.trim();
    }

    // Save triggers the pre-save hook — but password is not modified so it won't re-hash
    const updatedUser = await user.save();

    res.status(200).json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      mobile: updatedUser.mobile,
      role: updatedUser.role,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   PUT /api/auth/change-password
// @access  Protected
// @desc    Change the logged-in user's password
// ─────────────────────────────────────────────────────────────────────────────
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmNewPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmNewPassword) {
      return res.status(400).json({ message: 'All password fields are required' });
    }

    if (newPassword !== confirmNewPassword) {
      return res.status(400).json({ message: 'New passwords do not match' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }

    // Fetch user WITH password (it's excluded by default in queries)
    const user = await User.findById(req.user._id).select('+password');

    // Verify current password is correct before allowing a change
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    // Set new password — the pre-save hook will hash it automatically
    user.password = newPassword;
    await user.save();

    res.status(200).json({ message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { registerUser, loginUser, getMe, updateProfile, changePassword };
