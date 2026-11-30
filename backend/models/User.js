const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    mobile: {
      type: String,
      required: [true, 'Mobile number is required'],
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Never return password in queries UNLESS we explicitly ask with .select('+password')
    },
    // "customer" for regular users, "restaurantOwner" for restaurant managers
    role: {
      type: String,
      enum: ['customer', 'restaurantOwner'],
      default: 'customer',
    },
  },
  { timestamps: true } // Automatically adds createdAt and updatedAt fields
);

// Before saving a user, hash their password if it was changed
// This runs automatically every time we call user.save()
// NOTE: Mongoose 7+ does NOT pass `next` to async pre-hooks — just use async/await directly
userSchema.pre('save', async function () {
  // Only hash if password was modified (not on every save)
  if (!this.isModified('password')) return;

  // Generate a salt (random data) and hash the password with it
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Method to compare entered password with the stored hashed password
// Used during login
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);
module.exports = User;

