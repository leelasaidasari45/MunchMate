const jwt = require('jsonwebtoken');

// This function creates a JWT token for a logged-in user
// The token contains the user's ID so we can identify them on future requests
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },           // Payload — what we store inside the token
    process.env.JWT_SECRET,   // Secret key — only the server knows this
    { expiresIn: '7d' }       // Token expires after 7 days
  );
};

module.exports = generateToken;

