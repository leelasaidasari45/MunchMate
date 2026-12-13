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

  // Clear stale restaurant reference if cart is empty (fixes stuck localStorage state)
  useEffect(() => {
    if (cartItems.length === 0 && cartRestaurant !== null) {
      setCartRestaurant(null);
    }
  }, [cartItems.length, cartRestaurant]);

  // Add an item to cart
  // If the item is from a different restaurant, ask the user to confirm clearing the cart
  const addToCart = (item, restaurant, forceReplace = false) => {
    // Only warn if cart actually has items from a different restaurant
    if (
      !forceReplace &&
      cartItems.length > 0 &&
      cartRestaurant &&
      cartRestaurant._id !== restaurant._id
    ) {
      return { conflict: true, restaurant }; // Return conflict signal
    }

    // Replace cart completely when user confirms switching restaurants
    if (forceReplace) {
      setCartRestaurant(restaurant);
      setCartItems([{ ...item, quantity: 1 }]);
      return { conflict: false };
    }

    // Set the restaurant info if cart is empty
    if (cartItems.length === 0 || !cartRestaurant) {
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
      const next =
        existing && existing.quantity > 1
          ? prev.map((i) => (i._id === itemId ? { ...i, quantity: i.quantity - 1 } : i))
          : prev.filter((i) => i._id !== itemId);
      if (next.length === 0) {
        setCartRestaurant(null);
      }
      return next;
    });
  };

  // Remove an item completely from the cart
  const removeItemCompletely = (itemId) => {
    setCartItems((prev) => {
      const next = prev.filter((i) => i._id !== itemId);
      if (next.length === 0) {
        setCartRestaurant(null);
      }
      return next;
    });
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

