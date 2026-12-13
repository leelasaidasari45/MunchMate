import { Plus, Minus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import '../styles/FoodCard.css';

// Reusable vertical food item card matching the MunchMate reference design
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
      const confirm = window.confirm(
        'Your cart has items from another restaurant. Clear cart and add this item?'
      );
      if (confirm) {
        addToCart(item, restaurant, true);
      }
    }
  };

  return (
    <div className={`food-card ${!item.isAvailable ? 'food-unavailable' : ''}`}>
      {/* Top Food Image */}
      <div className="food-image-wrapper">
        {item.image ? (
          <img
            src={item.image}
            alt={item.foodName}
            className="food-image"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              const ph = e.currentTarget.parentElement.querySelector('.food-image-placeholder');
              if (ph) ph.style.display = 'flex';
            }}
          />
        ) : null}
        <div
          className="food-image-placeholder"
          style={{ display: item.image ? 'none' : 'flex' }}
        >
          <span>🍽️</span>
        </div>

        {/* Veg / Non-Veg indicator */}
        <span
          className={`food-veg-badge ${item.foodType === 'veg' ? 'veg' : 'non-veg'}`}
          title={item.foodType === 'veg' ? 'Vegetarian' : 'Non-Vegetarian'}
        >
          <span className="food-veg-dot" />
        </span>
      </div>

      {/* Food Info */}
      <div className="food-info">
        <h4 className="food-name" title={item.foodName}>{item.foodName}</h4>
        <p className="food-description">
          {item.description || 'Freshly prepared with authentic ingredients.'}
        </p>

        <div className="food-footer">
          <span className="food-price">₹{item.price}</span>

          {item.isAvailable ? (
            quantity === 0 ? (
              <button type="button" className="add-btn" onClick={handleAdd}>
                <span>Add</span>
                <Plus size={14} strokeWidth={2.8} />
              </button>
            ) : (
              <div className="quantity-controls">
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() => removeFromCart(item._id)}
                  aria-label="Decrease quantity"
                >
                  <Minus size={13} strokeWidth={2.6} />
                </button>
                <span className="qty-count">{quantity}</span>
                <button
                  type="button"
                  className="qty-btn"
                  onClick={handleAdd}
                  aria-label="Increase quantity"
                >
                  <Plus size={13} strokeWidth={2.6} />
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
