import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Clock,
  MapPin,
  Phone,
  Mail,
  Star,
  Search,
  ShoppingCart,
  ArrowRight,
  Utensils,
  UtensilsCrossed,
  Info,
  Plus,
  Minus,
  Trash2,
  Calendar,
} from 'lucide-react';
import { getRestaurantById, getMenuByRestaurant } from '../../services/api';
import { useCart } from '../../context/CartContext';
import FoodCard from '../../components/FoodCard';
import Loader from '../../components/Loader';
import '../../styles/RestaurantDetails.css';

const CATEGORIES = ['All', 'Starters', 'Main Course', 'Breads', 'Desserts', 'Beverages'];

const RestaurantDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    cartItems,
    cartRestaurant,
    cartCount,
    cartTotal,
    addToCart,
    removeFromCart,
    removeItemCompletely,
    clearCart,
  } = useCart();

  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Navigation Tabs ('menu' | 'about' | 'reviews')
  const [activeTab, setActiveTab] = useState('menu');

  // Menu Filters (preserved)
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [vegOnly, setVegOnly] = useState(false);
  const [menuSearch, setMenuSearch] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError('');

        const [restRes, menuRes] = await Promise.all([
          getRestaurantById(id),
          getMenuByRestaurant(id),
        ]);

        setRestaurant(restRes.data.restaurant || restRes.data);
        setMenuItems(
          menuRes.data.menuItems ||
            menuRes.data.menu ||
            (Array.isArray(menuRes.data) ? menuRes.data : [])
        );
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load restaurant details.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (loading) return <Loader />;
  if (error || !restaurant) {
    return (
      <div className="details-error-container">
        <h2>Oops!</h2>
        <p>{error || 'Restaurant not found.'}</p>
        <button className="btn-primary" onClick={() => navigate('/home')}>
          Browse Other Restaurants
        </button>
      </div>
    );
  }

  // Filter menu items (preserved)
  const filteredMenu = menuItems.filter((item) => {
    const matchesCategory =
      selectedCategory === 'All' ||
      (item.category && item.category.toLowerCase() === selectedCategory.toLowerCase());
    const matchesVeg = !vegOnly || item.foodType === 'veg';
    const matchesSearch =
      !menuSearch.trim() ||
      item.foodName.toLowerCase().includes(menuSearch.toLowerCase()) ||
      (item.description && item.description.toLowerCase().includes(menuSearch.toLowerCase()));

    return matchesCategory && matchesVeg && matchesSearch;
  });

  const cuisineText = Array.isArray(restaurant.cuisine)
    ? restaurant.cuisine.join(', ')
    : restaurant.cuisine || 'Multi-Cuisine';

  const prepTimeText = restaurant.preparationTime ? `${restaurant.preparationTime} min` : '15-25 min';
  const ratingValue = restaurant.rating || 4.7;
  const reviewsLabel = restaurant.numReviews ? `(${restaurant.numReviews} reviews)` : '(Top Rated)';

  const isCartFromOtherRestaurant =
    cartRestaurant && cartRestaurant._id !== restaurant._id && cartCount > 0;

  return (
    <div className="restaurant-details-redesign">
      {/* Decorative subtle organic background accents */}
      <div className="details-bg-swoosh-right" aria-hidden="true" />

      <div className="details-page-container">
        {/* ──────────────────────────────────────────────────────────────────── */}
        {/* SECTION 2: RESTAURANT DETAILS HERO BANNER                           */}
        {/* ──────────────────────────────────────────────────────────────────── */}
        <section className="details-hero-banner">
          {/* Right-side / Background Food Photography */}
          {restaurant.coverImage ? (
            <img
              src={restaurant.coverImage}
              alt={restaurant.restaurantName}
              className="hero-banner-bg-img"
            />
          ) : (
            <div className="hero-banner-bg-fallback" />
          )}

          {/* Smooth dark-warm gradient overlay for crisp text readability */}
          <div className="hero-banner-overlay" />

          <div className="hero-banner-content">
            {/* Restaurant Logo Box */}
            <div className="hero-logo-card">
              {restaurant.logo ? (
                <img
                  src={restaurant.logo}
                  alt={`${restaurant.restaurantName} logo`}
                  className="hero-logo-img"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    const fb = e.currentTarget.parentElement.querySelector('.hero-logo-fallback');
                    if (fb) fb.style.display = 'flex';
                  }}
                />
              ) : null}
              <div
                className="hero-logo-fallback"
                style={{ display: restaurant.logo ? 'none' : 'flex' }}
              >
                <span>{restaurant.restaurantName?.charAt(0).toUpperCase() || '🍽️'}</span>
              </div>
            </div>

            {/* Restaurant Details Info */}
            <div className="hero-info-block">
              <div className="hero-title-status-row">
                <h1 className="hero-restaurant-name">{restaurant.restaurantName}</h1>
                <span
                  className={`hero-status-pill ${restaurant.isAvailable ? 'open' : 'closed'}`}
                >
                  {restaurant.isAvailable ? 'Open Now' : 'Closed'}
                </span>
              </div>

              {/* Rating Pill */}
              <div className="hero-rating-pill">
                <Star size={14} fill="#E8440A" color="#E8440A" />
                <span className="rating-score">{ratingValue}</span>
                <span className="rating-reviews">{reviewsLabel}</span>
              </div>

              {/* Cuisine & Prep Time */}
              <div className="hero-meta-line">
                <span className="hero-meta-chip">
                  <Utensils size={14} />
                  <span>{cuisineText}</span>
                </span>
                <span className="meta-dot">•</span>
                <span className="hero-meta-chip">
                  <Clock size={14} />
                  <span>{prepTimeText}</span>
                </span>
              </div>

              {/* Description */}
              {restaurant.description && (
                <p className="hero-restaurant-desc">{restaurant.description}</p>
              )}
            </div>
          </div>
        </section>

        {/* ──────────────────────────────────────────────────────────────────── */}
        {/* SECTION 3: RESTAURANT NAVIGATION TABS                               */}
        {/* ──────────────────────────────────────────────────────────────────── */}
        <div className="details-tabs-bar" role="tablist" aria-label="Restaurant sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'menu'}
            className={`details-tab-pill ${activeTab === 'menu' ? 'active' : ''}`}
            onClick={() => setActiveTab('menu')}
          >
            <UtensilsCrossed size={16} />
            <span>Menu</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'about'}
            className={`details-tab-pill ${activeTab === 'about' ? 'active' : ''}`}
            onClick={() => setActiveTab('about')}
          >
            <Info size={16} />
            <span>About</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'reviews'}
            className={`details-tab-pill ${activeTab === 'reviews' ? 'active' : ''}`}
            onClick={() => setActiveTab('reviews')}
          >
            <Star size={16} fill={activeTab === 'reviews' ? '#FFFFFF' : '#E8440A'} />
            <span>Reviews</span>
          </button>
        </div>

        {/* ──────────────────────────────────────────────────────────────────── */}
        {/* MAIN TWO-COLUMN WORKSPACE: TAB CONTENT (LEFT) + CART SIDEBAR (RIGHT)*/}
        {/* ──────────────────────────────────────────────────────────────────── */}
        <div className="details-workspace-grid">
          {/* LEFT COLUMN */}
          <div className="details-main-panel">
            {activeTab === 'menu' && (
              <section className="our-menu-card">
                {/* Section Header */}
                <div className="our-menu-header">
                  <div className="our-menu-title-group">
                    <div className="our-menu-icon-box">
                      <UtensilsCrossed size={24} color="#E8440A" />
                    </div>
                    <div>
                      <h2 className="our-menu-heading">Our Menu</h2>
                      <p className="our-menu-subtitle">Delicious dishes, made with love.</p>
                    </div>
                  </div>

                  {/* Search & Veg Filter */}
                  <div className="menu-search-veg-row">
                    <div className="menu-search-pill">
                      <Search size={16} className="menu-search-icon" />
                      <input
                        type="text"
                        className="menu-search-field"
                        placeholder="Search dishes..."
                        value={menuSearch}
                        onChange={(e) => setMenuSearch(e.target.value)}
                      />
                    </div>

                    <button
                      type="button"
                      className={`veg-filter-pill ${vegOnly ? 'active' : ''}`}
                      onClick={() => setVegOnly(!vegOnly)}
                    >
                      <span className="veg-dot-indicator" />
                      <span>{vegOnly ? 'Veg Only' : 'Veg'}</span>
                    </button>
                  </div>
                </div>

                {/* Category Filter Pills */}
                <div className="menu-category-pills">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`menu-cat-pill ${selectedCategory === cat ? 'active' : ''}`}
                      onClick={() => setSelectedCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* 4-Column Menu Grid */}
                {filteredMenu.length === 0 ? (
                  <div className="menu-empty-state">
                    <span className="menu-empty-emoji">🍲</span>
                    <h3>No Food Items Found</h3>
                    <p>Try switching category or clearing the search filter.</p>
                    <button
                      type="button"
                      className="btn-reset-menu"
                      onClick={() => {
                        setSelectedCategory('All');
                        setVegOnly(false);
                        setMenuSearch('');
                      }}
                    >
                      Reset Menu Filters
                    </button>
                  </div>
                ) : (
                  <div className="our-menu-grid">
                    {filteredMenu.map((item) => (
                      <FoodCard key={item._id} item={item} restaurant={restaurant} />
                    ))}
                  </div>
                )}
              </section>
            )}

            {activeTab === 'about' && (
              <section className="info-tab-card">
                <h2 className="tab-card-title">About {restaurant.restaurantName}</h2>
                {restaurant.description && (
                  <p className="tab-about-desc">{restaurant.description}</p>
                )}

                <div className="about-details-grid">
                  <div className="about-detail-box">
                    <MapPin size={18} className="about-icon" />
                    <div>
                      <h4>Location</h4>
                      <p>
                        {restaurant.address || 'Address not listed'}
                        {restaurant.city ? `, ${restaurant.city}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="about-detail-box">
                    <Clock size={18} className="about-icon" />
                    <div>
                      <h4>Opening Hours</h4>
                      <p>
                        {restaurant.openingTime && restaurant.closingTime
                          ? `${restaurant.openingTime} - ${restaurant.closingTime}`
                          : 'Hours not specified'}
                      </p>
                    </div>
                  </div>

                  {restaurant.mobile && (
                    <div className="about-detail-box">
                      <Phone size={18} className="about-icon" />
                      <div>
                        <h4>Phone</h4>
                        <p>{restaurant.mobile}</p>
                      </div>
                    </div>
                  )}

                  {restaurant.email && (
                    <div className="about-detail-box">
                      <Mail size={18} className="about-icon" />
                      <div>
                        <h4>Email</h4>
                        <p>{restaurant.email}</p>
                      </div>
                    </div>
                  )}

                  {Array.isArray(restaurant.operatingDays) && restaurant.operatingDays.length > 0 && (
                    <div className="about-detail-box full-span">
                      <Calendar size={18} className="about-icon" />
                      <div>
                        <h4>Operating Days</h4>
                        <p>{restaurant.operatingDays.join(', ')}</p>
                      </div>
                    </div>
                  )}
                </div>
              </section>
            )}

            {activeTab === 'reviews' && (
              <section className="info-tab-card">
                <h2 className="tab-card-title">Customer Ratings & Reviews</h2>
                <div className="reviews-summary-box">
                  <div className="reviews-big-score">
                    <span className="score-number">{ratingValue}</span>
                    <div className="score-stars">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          size={18}
                          fill={n <= Math.round(ratingValue) ? '#FFA800' : 'none'}
                          color="#FFA800"
                        />
                      ))}
                    </div>
                    <span className="score-caption">Based on restaurant rating</span>
                  </div>
                  <p className="reviews-empty-note">
                    Customer reviews for {restaurant.restaurantName} are collected after completed
                    dine-in pre-orders.
                  </p>
                </div>
              </section>
            )}
          </div>

          {/* RIGHT COLUMN: SECTION 5 – SHOPPING CART SIDEBAR */}
          <aside className="cart-sidebar-panel" aria-label="Your Cart">
            <div className="cart-sidebar-card">
              {/* Cart Header */}
              <div className="cart-sidebar-header">
                <div className="cart-title-wrap">
                  <ShoppingCart size={22} color="#E8440A" strokeWidth={2.4} />
                  <h3>Your Cart</h3>
                </div>
                <span className="cart-count-pill">{cartCount}</span>
              </div>

              {/* Notice if cart belongs to another restaurant */}
              {isCartFromOtherRestaurant && (
                <div className="cart-conflict-note">
                  <span>
                    Items in cart are from <strong>{cartRestaurant.restaurantName}</strong>.
                  </span>
                  <button type="button" onClick={clearCart} className="cart-clear-link">
                    Clear
                  </button>
                </div>
              )}

              {/* Cart Items */}
              {cartItems.length === 0 ? (
                <div className="cart-sidebar-empty">
                  <div className="cart-empty-icon">🛒</div>
                  <p>Your cart is empty.</p>
                  <span>Add delicious dishes from the menu to get started!</span>
                </div>
              ) : (
                <>
                  <div className="cart-sidebar-items">
                    {cartItems.map((item) => (
                      <div key={item._id} className="sidebar-cart-item">
                        <div className="sidebar-item-thumb">
                          {item.image ? (
                            <img src={item.image} alt={item.foodName} />
                          ) : (
                            <span>🍽️</span>
                          )}
                        </div>

                        <div className="sidebar-item-details">
                          <h4 className="sidebar-item-name">{item.foodName}</h4>
                          <p className="sidebar-item-price">₹{item.price}</p>

                          <div className="sidebar-qty-row">
                            <button
                              type="button"
                              className="sidebar-qty-btn"
                              onClick={() => removeFromCart(item._id)}
                              aria-label={`Decrease ${item.foodName}`}
                            >
                              <Minus size={12} />
                            </button>
                            <span className="sidebar-qty-val">{item.quantity}</span>
                            <button
                              type="button"
                              className="sidebar-qty-btn"
                              onClick={() => addToCart(item, cartRestaurant || restaurant)}
                              aria-label={`Increase ${item.foodName}`}
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                        </div>

                        <button
                          type="button"
                          className="sidebar-remove-btn"
                          onClick={() => removeItemCompletely(item._id)}
                          aria-label={`Remove ${item.foodName}`}
                          title="Remove item"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Subtotal & Checkout */}
                  <div className="cart-sidebar-footer">
                    <div className="cart-subtotal-row">
                      <span>Subtotal</span>
                      <span className="cart-subtotal-amount">₹{cartTotal}</span>
                    </div>

                    <button
                      type="button"
                      className="btn-proceed-checkout"
                      onClick={() => navigate('/cart')}
                    >
                      <span>Proceed to Checkout</span>
                      <ArrowRight size={17} />
                    </button>
                  </div>
                </>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default RestaurantDetails;
