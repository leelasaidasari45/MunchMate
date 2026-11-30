import { createContext, useContext, useState, useEffect } from 'react';

// Global cart state — accessible from any component
const CartContext = createContext();

export const CartProvider = ({ children }) => {
  // Cart items are stored in state. Each item looks like:
  // { _id, foodName, price, image, quantity, restaurantId, restaurantName }
  const [cartItems, setCartItems] = useState(() => {
    // Load cart from localStorage so it persists across page refreshes
    const saved = localStorage.getItem('munchmate_cart');
    return saved ? JSON.parse(saved) : [];
  });

  // The restaurant this cart belongs to (customers can only order from one restaurant at a time)
  const [cartRestaurant, setCartRestaurant] = useState(() => {
    const saved = localStorage.getItem('munchmate_cart_restaurant');
    return saved ? JSON.parse(saved) : null;
  });

  // Save to localStorage whenever cart changes
  useEffect(() => {
    localStorage.setItem('munchmate_cart', JSON.stringify(cartItems));
    localStorage.setItem('munchmate_cart_restaurant', JSON.stringify(cartRestaurant));
  }, [cartItems, cartRestaurant]);

  // Add an item to cart
  // If the item is from a different restaurant, ask the user to confirm clearing the cart
  const addToCart = (item, restaurant) => {
    // If cart has items from a different restaurant, warn the user
    if (cartRestaurant && cartRestaurant._id !== restaurant._id) {
      return { conflict: true, restaurant }; // Return conflict signal
    }

    // Set the restaurant info if cart is empty
    if (cartItems.length === 0) {
      setCartRestaurant(restaurant);
    }

    setCartItems((prev) => {
      const existing = prev.find((i) => i._id === item._id);
      if (existing) {
        // Increase quantity if item already in cart
        return prev.map((i) => (i._id === item._id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      // Add new item with quantity 1
      return [...prev, { ...item, quantity: 1 }];
    });

    return { conflict: false };
  };

  // Remove one unit of an item from cart
  const removeFromCart = (itemId) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i._id === itemId);
      if (existing && existing.quantity > 1) {
        return prev.map((i) => (i._id === itemId ? { ...i, quantity: i.quantity - 1 } : i));
      }
      // Remove completely if quantity reaches 0
      return prev.filter((i) => i._id !== itemId);
    });
  };

  // Remove an item completely from the cart
  const removeItemCompletely = (itemId) => {
    setCartItems((prev) => prev.filter((i) => i._id !== itemId));
  };

  // Clear the entire cart (used after order is placed or when switching restaurants)
  const clearCart = () => {
    setCartItems([]);
    setCartRestaurant(null);
  };

  // Calculate the total price of all items in the cart
  const cartTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Total number of individual items in the cart (used for cart badge)
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const value = {
    cartItems,
    cartRestaurant,
    addToCart,
    removeFromCart,
    removeItemCompletely,
    clearCart,
    cartTotal,
    cartCount,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

// Custom hook for accessing the cart
// Example: const { cartItems, addToCart, cartTotal } = useCart();
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used inside a CartProvider');
  }
  return context;
};

