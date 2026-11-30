import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Clock, MapPin, Phone, Star, Search, ShoppingBag, ArrowRight } from 'lucide-react';
import { getRestaurantById, getMenuByRestaurant } from '../../services/api';
import { useCart } from '../../context/CartContext';
import FoodCard from '../../components/FoodCard';
import Loader from '../../components/Loader';
import '../../styles/RestaurantDetails.css';

const CATEGORIES = ['All', 'Starters', 'Main Course', 'Breads', 'Desserts', 'Beverages'];

const RestaurantDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { cartItems, cartRestaurant, cartCount, cartTotal } = useCart();

  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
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
        setMenuItems(menuRes.data.menuItems || menuRes.data.menu || (Array.isArray(menuRes.data) ? menuRes.data : []));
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
      <div className="container" style={{ padding: '5rem 1.5rem', textAlign: 'center' }}>
        <h2 style={{ color: 'var(--danger)', marginBottom: '1rem' }}>Oops!</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
          {error || 'Restaurant not found.'}
        </p>
        <button className="btn-primary" onClick={() => navigate('/home')}>
          Browse Other Restaurants
        </button>
      </div>
    );
  }

  // Filter menu items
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

  const isCartFromThisRestaurant =
    cartRestaurant && cartRestaurant._id === restaurant._id && cartCount > 0;

  return (
    <div className="restaurant-details-page">
      {/* ─── Hero Cover Banner ──────────────────────────────────────────────── */}
      <div className="details-hero">
        {restaurant.coverImage ? (
          <img
            src={restaurant.coverImage}
            alt={restaurant.restaurantName}
            className="details-cover"
          />
        ) : (
          <div className="details-cover-placeholder">
            <span>🍽️</span>
          </div>
        )}

        <div className="details-header-card">
          <div className="details-header-inner">
            <div style={{ flex: 1 }}>
              <div className="details-title-row">
                <h1 className="details-name">{restaurant.restaurantName}</h1>
                <span
                  className={`details-status-badge ${
                    restaurant.isAvailable ? 'open' : 'closed'
                  }`}
                >
                  {restaurant.isAvailable ? 'Open Now' : 'Currently Closed'}
                </span>
              </div>

              <p className="details-cuisine-text">
                {Array.isArray(restaurant.cuisine)
                  ? restaurant.cuisine.join(' • ')
                  : restaurant.cuisine}
              </p>

              <div className="details-meta-row">
                <div className="meta-item">
                  <MapPin size={16} />
                  <span>
                    {restaurant.address}, {restaurant.city}
                  </span>
                </div>
                <div className="meta-item">
                  <Clock size={16} />
                  <span>
                    {restaurant.openingTime} - {restaurant.closingTime}
                  </span>
                </div>
                {restaurant.mobile && (
                  <div className="meta-item">
                    <Phone size={16} />
                    <span>{restaurant.mobile}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="details-side-box">
              <div className="side-box-label">Avg Preparation Time</div>
              <div className="side-box-value">⚡ ~{restaurant.preparationTime || 30} mins</div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                Cooked fresh before your arrival
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Menu Section ────────────────────────────────────────────────────── */}
      <div className="details-content-wrapper">
        <div className="menu-controls-card">
          <div className="menu-filter-top-row">
            <div className="search-input-wrap menu-search-input">
              <Search size={18} className="search-icon" />
              <input
                type="text"
                className="form-input"
                placeholder="Search food items in menu..."
                value={menuSearch}
                onChange={(e) => setMenuSearch(e.target.value)}
              />
            </div>

            <button
              type="button"
              className={`veg-toggle-btn ${vegOnly ? 'active' : ''}`}
              onClick={() => setVegOnly(!vegOnly)}
            >
              <span
                style={{
                  width: '10px',
                  height: '10px',
                  borderRadius: '50%',
                  background: vegOnly ? '#fff' : '#22c55e',
                  display: 'inline-block',
                }}
              ></span>
              {vegOnly ? 'Showing Veg Only' : 'Veg Only'}
            </button>
          </div>

          {/* Category Tabs */}
          <div className="category-tabs-row">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`cat-tab-btn ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Menu Items Grid */}
        {filteredMenu.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-icon">🍲</span>
            <h3>No Food Items Found</h3>
            <p>Try switching category or clearing the search filter.</p>
            <button
              className="btn-outline"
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
          <div className="menu-grid">
            {filteredMenu.map((item) => (
              <FoodCard key={item._id} item={item} restaurant={restaurant} />
            ))}
          </div>
        )}
      </div>

      {/* ─── Floating Bottom Cart Bar ────────────────────────────────────────── */}
      {isCartFromThisRestaurant && (
        <div className="floating-cart-bar">
          <div className="floating-cart-info">
            <h4>
              <ShoppingBag size={18} style={{ display: 'inline', marginRight: '6px' }} />
              {cartCount} {cartCount === 1 ? 'item' : 'items'} in your cart
            </h4>
            <p>From {restaurant.restaurantName}</p>
          </div>

          <div className="floating-cart-actions">
            <div className="floating-cart-total">₹{cartTotal}</div>
            <button
              className="floating-checkout-btn"
              onClick={() => navigate('/cart')}
            >
              View Cart & Book Table <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default RestaurantDetails;
