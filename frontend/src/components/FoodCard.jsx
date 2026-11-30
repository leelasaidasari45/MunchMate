import { Plus, Minus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import '../styles/FoodCard.css';

// Reusable food item card used on the Restaurant Details page
const FoodCard = ({ item, restaurant }) => {
  const { cartItems, addToCart, removeFromCart } = useCart();
  const { user } = useAuth();

  // Check if this item is already in the cart and how many
  const cartItem = cartItems.find((c) => c._id === item._id);
  const quantity = cartItem ? cartItem.quantity : 0;

  const handleAdd = () => {
    if (!user || user.role !== 'customer') {
      alert('Please login as a customer to add items to cart.');
      return;
    }
    const result = addToCart(item, restaurant);
    if (result?.conflict) {
      // Ask the user if they want to clear the cart and start fresh
      const confirm = window.confirm(
        'Your cart has items from another restaurant. Clear cart and add this item?'
      );
      if (confirm) {
        // CartContext will handle clearing — call again after context clears
        // This is handled in a simple way for beginners
        addToCart(item, restaurant);
      }
    }
  };

  return (
    <div className={`food-card ${!item.isAvailable ? 'food-unavailable' : ''}`}>
      {/* Food Image */}
      <div className="food-image-wrapper">
        {item.image ? (
          <img src={item.image} alt={item.foodName} className="food-image" />
        ) : (
          <div className="food-image-placeholder">
            {/* ADD FOOD PLACEHOLDER IMAGE HERE */}
            <span>🍽️</span>
          </div>
        )}
      </div>

      {/* Food Info */}
      <div className="food-info">
        <div className="food-header">
          {/* Veg / Non-veg indicator dot */}
          <span className={`food-type-dot ${item.foodType === 'veg' ? 'veg' : 'non-veg'}`}></span>
          <h4 className="food-name">{item.foodName}</h4>
        </div>
        <p className="food-description">{item.description}</p>
        <div className="food-footer">
          <span className="food-price">₹{item.price}</span>

          {item.isAvailable ? (
            quantity === 0 ? (
              <button className="add-btn" onClick={handleAdd}>
                <Plus size={16} /> Add
              </button>
            ) : (
              // Quantity controls once item is in cart
              <div className="quantity-controls">
                <button className="qty-btn" onClick={() => removeFromCart(item._id)}>
                  <Minus size={14} />
                </button>
                <span className="qty-count">{quantity}</span>
                <button className="qty-btn" onClick={handleAdd}>
                  <Plus size={14} />
                </button>
              </div>
            )
          ) : (
            <span className="unavailable-label">Unavailable</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default FoodCard;

