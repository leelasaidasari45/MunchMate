import { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, registerUser, getMe } from '../services/api';

// Create the context — this is like a global store for auth state
const AuthContext = createContext();

// AuthProvider wraps the entire app and makes auth state available everywhere
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);       // Logged-in user object
  const [loading, setLoading] = useState(true); // True while checking if user is logged in

  // On app load, check if there's already a token in localStorage
  // If yes, fetch the user's info from the backend
  useEffect(() => {
    const token = localStorage.getItem('munchmate_token');
    if (token) {
      fetchCurrentUser();
    } else {
      setLoading(false);
    }
  }, []);

  // Fetch the current logged-in user's data from backend
  const fetchCurrentUser = async () => {
    try {
      const { data } = await getMe();
      setUser(data);
    } catch (error) {
      // Token is expired or invalid — clear it
      localStorage.removeItem('munchmate_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  // Login function — called from Login page
  const login = async (email, password) => {
    const { data } = await loginUser({ email, password });
    // Save the JWT token in localStorage for future requests
    localStorage.setItem('munchmate_token', data.token);
    setUser(data.user);
    return data.user; // Return so the login page knows the user's role
  };

  // Register function — called from Register page
  const register = async (formData) => {
    const { data } = await registerUser(formData);
    localStorage.setItem('munchmate_token', data.token);
    setUser(data.user);
    return data.user;
  };

  // Logout — clear token and reset user state
  const logout = () => {
    localStorage.removeItem('munchmate_token');
    setUser(null);
  };

  // Directly update user state in context (e.g. after profile edit)
  const updateUserData = (updatedUser) => {
    setUser((prev) => ({ ...prev, ...updatedUser }));
  };

  // The value object is what components get when they call useAuth()
  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateUserData,
    fetchCurrentUser,
    isCustomer: user?.role === 'customer',
    isOwner: user?.role === 'restaurantOwner',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook — components use this to access auth state
// Example: const { user, login, logout } = useAuth();
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
};

