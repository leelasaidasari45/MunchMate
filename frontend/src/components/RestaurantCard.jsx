import { useNavigate } from 'react-router-dom';
import { Star, Clock, ArrowRight } from 'lucide-react';
import '../styles/RestaurantCard.css';

// ============================================================================
// 📸 RESTAURANT CARD COMPONENT (Matching Reference Design)
// Uses existing restaurant data from backend without modifying logic.
// ============================================================================
const RestaurantCard = ({ restaurant }) => {
  const navigate = useNavigate();

  const cuisineText = Array.isArray(restaurant.cuisine)
    ? restaurant.cuisine.join(', ')
    : (restaurant.cuisine || 'Multi-Cuisine');

  const prepTimeText = restaurant.preparationTime
    ? `${restaurant.preparationTime} min`
    : '15-25 min';

  const ratingValue = restaurant.rating || 4.6;

  const handleCardClick = () => {
    navigate(`/restaurant/${restaurant._id}`);
  };

  return (
    <div
      className="restaurant-discovery-card"
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter') handleCardClick();
      }}
    >
      {/* Top Image Container */}
      <div className="card-top-image-box">
        {restaurant.coverImage ? (
          <img
            src={restaurant.coverImage}
            alt={restaurant.restaurantName}
            className="card-restaurant-img"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              const fallback = e.currentTarget.parentElement.querySelector('.card-img-placeholder-box');
              if (fallback) fallback.style.display = 'flex';
            }}
          />
        ) : null}

        <div
          className="card-img-placeholder-box"
          style={{ display: restaurant.coverImage ? 'none' : 'flex' }}
        >
          <span className="placeholder-dish-emoji">🍽️</span>
          <span className="placeholder-dish-label">{restaurant.restaurantName}</span>
        </div>

        {/* Floating Rating Badge (Top Right) */}
        <div className="card-floating-rating">
          <Star size={13} fill="#FFA800" color="#FFA800" strokeWidth={1} />
          <span>{ratingValue}</span>
        </div>

        {/* Subtle Closed Status Badge if restaurant is marked unavailable */}
        {restaurant.isAvailable === false && (
          <div className="card-floating-closed-badge">Closed</div>
        )}
      </div>

      {/* Card Info Bottom */}
      <div className="card-content-area">
        <div className="card-text-details">
          <h3 className="card-restaurant-title">{restaurant.restaurantName}</h3>
          <p className="card-meta-line">
            <Clock size={14} className="meta-clock-svg" />
            <span>{cuisineText} • {prepTimeText}</span>
          </p>
        </div>

        {/* Circular Action Arrow Button */}
        <button
          className="card-circle-arrow-btn"
          aria-label={`View ${restaurant.restaurantName}`}
          onClick={(e) => {
            e.stopPropagation(); // Avoid double event trigger
            navigate(`/restaurant/${restaurant._id}`);
          }}
        >
          <ArrowRight size={18} color="#ffffff" strokeWidth={2.4} />
        </button>
      </div>
    </div>
  );
};

export default RestaurantCard;
