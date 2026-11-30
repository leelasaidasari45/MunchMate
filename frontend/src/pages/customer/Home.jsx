import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  LayoutGrid,
  Pizza,
  Sandwich,
  Utensils,
  Soup,
  Coffee,
  ChevronDown,
  RefreshCw,
  MapPin,
  Clock
} from 'lucide-react';
import { getAllRestaurants } from '../../services/api';
import RestaurantCard from '../../components/RestaurantCard';
import Loader from '../../components/Loader';
import '../../styles/Home.css';

// ============================================================================
// 📸 IMAGE URL CONFIGURATION
// Paste your Explore Restaurants Hero Pizza image URL below.
// If left empty (""), a clean culinary graphic is displayed without broken images.
// ============================================================================
export const RESTAURANT_HERO_IMAGE = "https://i.pinimg.com/1200x/0b/05/92/0b0592552e242329ac6f8c7554a6162a.jpg"; // <-- PASTE YOUR HERO PIZZA IMAGE URL HERE

// Primary quick-filter categories with matching icons from reference design
const PRIMARY_CATEGORIES = [
  { id: 'All', label: 'All', icon: LayoutGrid },
  { id: 'Pizza', label: 'Pizza', icon: Pizza },
  { id: 'Burger', label: 'Burger', icon: Sandwich },
  { id: 'Indian', label: 'Indian', icon: Utensils },
  { id: 'Chinese', label: 'Chinese', icon: Soup },
  { id: 'Cafe', label: 'Cafe', icon: Coffee },
];

// Additional cuisines available via the "More ∨" dropdown
const MORE_CUISINES = [
  'North Indian',
  'South Indian',
  'Biryani',
  'Italian',
  'Fast Food',
  'Continental',
  'Desserts',
];

const Home = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Initial values from query string
  const initialCuisine = searchParams.get('cuisine') || 'All';
  const initialSearch = searchParams.get('search') || '';
  const initialCity = searchParams.get('city') || '';

  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter states
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [selectedCity, setSelectedCity] = useState(initialCity);
  const [selectedCuisine, setSelectedCuisine] = useState(initialCuisine);
  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);

  const moreDropdownRef = useRef(null);

  // Close "More" dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (moreDropdownRef.current && !moreDropdownRef.current.contains(event.target)) {
        setMoreDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch restaurants whenever filters update
  const fetchRestaurants = async (search = searchTerm, city = selectedCity, cuisine = selectedCuisine) => {
    try {
      setLoading(true);
      setError('');

      const params = {};
      if (search.trim()) params.search = search.trim();
      if (city.trim()) params.city = city.trim();
      if (cuisine && cuisine !== 'All') params.cuisine = cuisine;

      const { data } = await getAllRestaurants(params);
      setRestaurants(data.restaurants || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load restaurants. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurants(searchTerm, selectedCity, selectedCuisine);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = {};
    if (searchTerm) params.search = searchTerm;
    if (selectedCity) params.city = selectedCity;
    if (selectedCuisine && selectedCuisine !== 'All') params.cuisine = selectedCuisine;
    setSearchParams(params);

    fetchRestaurants(searchTerm, selectedCity, selectedCuisine);
  };

  const handleCuisineSelect = (cuisine) => {
    setSelectedCuisine(cuisine);
    setMoreDropdownOpen(false);

    const params = {};
    if (searchTerm) params.search = searchTerm;
    if (selectedCity) params.city = selectedCity;
    if (cuisine !== 'All') params.cuisine = cuisine;
    setSearchParams(params);

    fetchRestaurants(searchTerm, selectedCity, cuisine);
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedCity('');
    setSelectedCuisine('All');
    setSearchParams({});
    fetchRestaurants('', '', 'All');
  };

  // Determine if active cuisine is one of the "More" options
  const isMoreActive = MORE_CUISINES.includes(selectedCuisine);

  return (
    <div className="restaurant-discovery-page">
      {/* ────────────────────────────────────────────────────────────────────── */}
      {/* SECTION 2: HERO SECTION                                                */}
      {/* ────────────────────────────────────────────────────────────────────── */}
      <section className="explore-hero-section">
        {/* Soft organic peach wave in the top-right background */}
        <div className="explore-organic-swoosh" aria-hidden="true" />

        <div className="explore-hero-container">
          {/* Left Column: Heading, Subtitle & Capsule Search Bar */}
          <div className="explore-hero-left">
            <h1 className="explore-hero-title">Explore Restaurants</h1>
            <p className="explore-hero-subtitle">Discover top-rated restaurants near you.</p>

            {/* Rounded Capsule Search Bar Form */}
            <form onSubmit={handleSearchSubmit} className="explore-search-bar">
              <div className="search-input-field">
                <Search size={20} className="search-lens-icon" />
                <input
                  type="text"
                  className="search-text-input"
                  placeholder="Search for restaurants..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <button type="submit" className="explore-search-submit-btn">
                <Search size={16} strokeWidth={2.5} />
                <span>Search</span>
              </button>
            </form>
          </div>

          {/* Right Column: Hero Pizza Image Display */}
          <div className="explore-hero-right">
            <div className="hero-pizza-display">
              {/* Ambient warm glow behind pizza */}
              <div className="hero-pizza-ambient-glow" aria-hidden="true" />

              {RESTAURANT_HERO_IMAGE ? (
                <div className="hero-pizza-wrapper">
                  <img
                    src={RESTAURANT_HERO_IMAGE}
                    alt="Freshly baked pizza with melted cheese pull on a wooden board"
                    className="hero-pizza-image"
                  />
                  {/* Natural floor shadow underneath */}
                  <div className="hero-pizza-floor-shadow" aria-hidden="true" />

                  {/* Decorative orange rays on top-right of pizza */}
                  <div className="pizza-accent-rays" aria-hidden="true">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              ) : (
                /* Fallback stylized pizza graphic when URL hasn't been pasted yet */
                <div className="hero-pizza-placeholder">
                  <div className="pizza-placeholder-inner">
                    <span className="pizza-big-emoji">🍕</span>
                    <div className="pizza-placeholder-text">
                      <strong>Hero Pizza Image Slot</strong>
                      <p>Paste image URL in <code>RESTAURANT_HERO_IMAGE</code></p>
                    </div>
                  </div>
                  {/* Decorative orange rays on right */}
                  <div className="pizza-accent-rays" aria-hidden="true">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ────────────────────────────────────────────────────────────────────── */}
      {/* SECTION 3: FOOD CATEGORY FILTERS                                       */}
      {/* ────────────────────────────────────────────────────────────────────── */}
      <section className="category-filters-section">
        <div className="category-filters-container">
          <div className="category-pills-row">
            {/* Primary Category Buttons with Icons */}
            {PRIMARY_CATEGORIES.map((cat) => {
              const IconComp = cat.icon;
              const isActive = selectedCuisine === cat.id;

              return (
                <button
                  key={cat.id}
                  type="button"
                  className={`category-pill-btn ${isActive ? 'active' : ''}`}
                  onClick={() => handleCuisineSelect(cat.id)}
                >
                  <IconComp size={18} className="cat-icon" />
                  <span>{cat.label}</span>
                </button>
              );
            })}

            {/* "More ∨" Dropdown Button */}
            <div className="more-category-wrapper" ref={moreDropdownRef}>
              <button
                type="button"
                className={`category-pill-btn more-btn ${isMoreActive ? 'active' : ''}`}
                onClick={() => setMoreDropdownOpen(!moreDropdownOpen)}
                aria-expanded={moreDropdownOpen}
              >
                <span>{isMoreActive ? selectedCuisine : 'More'}</span>
                <ChevronDown size={16} className={`chevron-icon ${moreDropdownOpen ? 'open' : ''}`} />
              </button>

              {/* Dropdown Menu for other cuisines */}
              {moreDropdownOpen && (
                <div className="more-cuisines-menu">
                  {MORE_CUISINES.map((cuisine) => (
                    <button
                      key={cuisine}
                      type="button"
                      className={`more-menu-item ${selectedCuisine === cuisine ? 'selected' : ''}`}
                      onClick={() => handleCuisineSelect(cuisine)}
                    >
                      {cuisine}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ────────────────────────────────────────────────────────────────────── */}
      {/* SECTION 4: RESTAURANT LISTING GRID (3 Columns Desktop)                 */}
      {/* ────────────────────────────────────────────────────────────────────── */}
      <section className="restaurant-grid-section">
        <div className="restaurant-grid-container">
          {/* Active Filter Indicators & Reset Option */}
          {(searchTerm || selectedCity || selectedCuisine !== 'All') && (
            <div className="active-filter-bar">
              <span className="filter-summary">
                Filtering by:{' '}
                {selectedCuisine !== 'All' && <strong>Category: {selectedCuisine} </strong>}
                {searchTerm && <strong>Keyword: "{searchTerm}" </strong>}
                {selectedCity && <strong>City: {selectedCity}</strong>}
              </span>
              <button className="btn-reset-filters" onClick={handleResetFilters}>
                <RefreshCw size={14} />
                <span>Reset Filters</span>
              </button>
            </div>
          )}

          {/* Loading, Error, and Real Data States */}
          {error && <div className="discovery-error-alert">{error}</div>}

          {loading ? (
            <div className="discovery-loader-wrapper">
              <Loader />
            </div>
          ) : restaurants.length === 0 ? (
            /* Authentic empty state (no sample data injected) */
            <div className="discovery-empty-state">
              <span className="empty-dish-icon">🍽️</span>
              <h3>No Restaurants Found</h3>
              <p>
                We couldn't find any restaurants matching your search criteria. Try modifying your search or reset filters.
              </p>
              <button className="btn-discovery-reset" onClick={handleResetFilters}>
                <RefreshCw size={16} />
                <span>View All Restaurants</span>
              </button>
            </div>
          ) : (
            /* Responsive 3-Column Restaurant Card Grid */
            <div className="discovery-cards-grid">
              {restaurants.map((restaurant) => (
                <RestaurantCard key={restaurant._id} restaurant={restaurant} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;
