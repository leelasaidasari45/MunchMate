import { Link, useNavigate } from 'react-router-dom';
import { Plus, Minus, Trash2, ArrowRight, ArrowLeft, Utensils, AlertCircle } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import '../../styles/Cart.css';

const Cart = () => {
  const navigate = useNavigate();
  const {
    cartItems,
    cartRestaurant,
    addToCart,
    removeFromCart,
    removeItemCompletely,
    clearCart,
    cartTotal,
    cartCount,
  } = useCart();

  // 5% GST calculation matching backend order logic
  const tax = Math.round(cartTotal * 0.05);
  const totalAmount = cartTotal + tax;
  const advanceAmount = Math.round(totalAmount * 0.5);
  const remainingAmount = totalAmount - advanceAmount;

  if (cartItems.length === 0) {
    return (
      <div className="cart-page">
        <div className="empty-state">
          <span className="empty-state-icon">🛒</span>
          <h3>Your Cart is Empty</h3>
          <p>You haven't added any dishes yet. Explore our restaurant menus to pre-order food!</p>
          <Link to="/home" className="btn-primary">
            Browse Restaurants
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-title-row">
        <div>
          <h1 className="cart-title">Your Food Cart</h1>
          {cartRestaurant && (
            <div className="cart-restaurant-badge">
              <Utensils size={15} /> Ordering from: {cartRestaurant.restaurantName}
            </div>
          )}
        </div>

        <button className="clear-cart-btn" onClick={() => {
          if (window.confirm('Are you sure you want to clear your cart?')) {
            clearCart();
          }
        }}>
          <Trash2 size={16} /> Clear Cart
        </button>
      </div>

      <div className="cart-layout">
        {/* ─── Cart Items List ──────────────────────────────────────────────── */}
        <div className="cart-items-card">
          {cartItems.map((item) => (
            <div key={item._id} className="cart-item-row">
              <div className="cart-item-left">
                {item.image ? (
                  <img src={item.image} alt={item.foodName} className="cart-item-img" />
                ) : (
                  <div className="cart-item-img-placeholder">🍲</div>
                )}
                <div>
                  <h4 className="cart-item-name">
                    <span className={`food-type-dot ${item.foodType === 'veg' ? 'veg' : 'non-veg'}`}></span>
                    {item.foodName}
                  </h4>
                  <p className="cart-item-price">₹{item.price} each</p>
                </div>
              </div>

              <div className="cart-item-right">
                {/* Quantity Controls */}
                <div className="quantity-controls">
                  <button className="qty-btn" onClick={() => removeFromCart(item._id)}>
                    <Minus size={14} />
                  </button>
                  <span className="qty-count">{item.quantity}</span>
                  <button className="qty-btn" onClick={() => addToCart(item, cartRestaurant)}>
                    <Plus size={14} />
                  </button>
                </div>

                <div className="cart-item-subtotal">₹{item.price * item.quantity}</div>

                <button
                  className="cart-trash-btn"
                  title="Remove from cart"
                  onClick={() => removeItemCompletely(item._id)}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          ))}

          <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-light)' }}>
            <Link
              to={cartRestaurant ? `/restaurant/${cartRestaurant._id}` : '/home'}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                color: 'var(--primary)',
                fontWeight: 600,
                fontSize: '0.9rem',
              }}
            >
              <ArrowLeft size={16} /> Add more dishes from {cartRestaurant?.restaurantName || 'restaurant'}
            </Link>
          </div>
        </div>

        {/* ─── Bill Summary & Advance Details ───────────────────────────────── */}
        <div className="cart-summary-card">
          <h3 className="summary-title">Bill Breakdown</h3>

          <div className="summary-line">
            <span>Items Subtotal ({cartCount} items)</span>
            <span>₹{cartTotal}</span>
          </div>

          <div className="summary-line">
            <span>GST & Restaurant Taxes (5%)</span>
            <span>₹{tax}</span>
          </div>

          <div className="summary-line total-line">
            <span>Total Value</span>
            <span>₹{totalAmount}</span>
          </div>

          {/* 50% Advance Highlight Box */}
          <div className="summary-advance-box">
            <div className="advance-row">
              <span className="advance-label">Advance Payable (50%):</span>
              <span className="advance-amount">₹{advanceAmount}</span>
            </div>
            <p className="advance-note">
              Pay 50% online to confirm table booking & prep. Settle the remaining <strong>₹{remainingAmount}</strong> directly at the restaurant.
            </p>
          </div>

          <button
            className="btn-primary proceed-booking-btn"
            onClick={() => navigate('/booking')}
          >
            Proceed to Table Booking <ArrowRight size={18} />
          </button>

          <Link
            to={cartRestaurant ? `/restaurant/${cartRestaurant._id}` : '/home'}
            className="continue-shopping-btn"
          >
            ← Back to Restaurant Menu
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Cart;
