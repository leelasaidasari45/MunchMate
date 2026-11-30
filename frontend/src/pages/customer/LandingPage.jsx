import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Zap,
  Calendar,
  CreditCard,
  CheckCircle2,
  Search,
  Clock,
  Smile,
  Star,
  ArrowRight,
  Play,
  ChevronRight,
  ChefHat,
  Check,
  ShoppingBag,
  PartyPopper,
  Sparkles,
  Utensils
} from 'lucide-react';
import { getAllRestaurants } from '../../services/api';
import '../../styles/LandingPage.css';

// ============================================================================
// 📸 IMAGE URL CONFIGURATION
// You can paste your own image URLs into the quotes below.
// If left empty (""), the clean fallback placeholder graphic is displayed.
// ============================================================================
export const LANDING_PAGE_IMAGES = {
  // Section 2: Hero Food Image (Burger, French Fries, Cold Drink on wooden board)
  // PASTE YOUR HERO FOOD IMAGE URL HERE:
  heroFood: "https://i.pinimg.com/1200x/8f/62/51/8f62519b6382856957f74fc094f7bab4.jpg",

  // Section 5: Popular Restaurants Images (Fallback when backend has no cover images)
  restaurants: {
    pizzaHut: "",        // <-- PASTE PIZZA HUT IMAGE URL HERE
    burgerKing: "",      // <-- PASTE BURGER KING IMAGE URL HERE
    paradiseBiryani: "", // <-- PASTE PARADISE BIRYANI IMAGE URL HERE
    sushiHouse: "",      // <-- PASTE SUSHI HOUSE IMAGE URL HERE
  },

  // Section 6: Real-time Order Tracking Smartphone Image (Optional)
  // If left empty, our realistic CSS/HTML smartphone mockup is rendered.
  trackingMockup: "",    // <-- PASTE SMARTPHONE MOCKUP IMAGE URL HERE (OPTIONAL)
};

// Default showcase restaurants matching reference image if backend is empty/loading
const DEFAULT_POPULAR_RESTAURANTS = [
  {
    _id: 'default-1',
    restaurantName: 'Pizza Hut',
    cuisine: ['Italian'],
    preparationTime: '10-20',
    rating: 4.7,
    imageKey: 'pizzaHut',
    defaultIcon: '🍕',
  },
  {
    _id: 'default-2',
    restaurantName: 'Burger King',
    cuisine: ['Fast Food'],
    preparationTime: '15-25',
    rating: 4.6,
    imageKey: 'burgerKing',
    defaultIcon: '🍔',
  },
  {
    _id: 'default-3',
    restaurantName: 'Paradise Biryani',
    cuisine: ['Biryani'],
    preparationTime: '15-25',
    rating: 4.8,
    imageKey: 'paradiseBiryani',
    defaultIcon: '🍛',
  },
  {
    _id: 'default-4',
    restaurantName: 'Sushi House',
    cuisine: ['Asian'],
    preparationTime: '20-30',
    rating: 4.6,
    imageKey: 'sushiHouse',
    defaultIcon: '🍣',
  },
];

const LandingPage = () => {
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState([]);
  const [loadingRestaurants, setLoadingRestaurants] = useState(true);

  // Fetch real restaurant data from existing backend API
  useEffect(() => {
    let isMounted = true;
    const fetchPopular = async () => {
      try {
        setLoadingRestaurants(true);
        const { data } = await getAllRestaurants({ limit: 4 });
        if (isMounted) {
          if (data && data.restaurants && data.restaurants.length > 0) {
            setRestaurants(data.restaurants.slice(0, 4));
          } else {
            setRestaurants(DEFAULT_POPULAR_RESTAURANTS);
          }
        }
      } catch (err) {
        console.warn('Could not fetch restaurants from API, using showcase items:', err);
        if (isMounted) {
          setRestaurants(DEFAULT_POPULAR_RESTAURANTS);
        }
      } finally {
        if (isMounted) setLoadingRestaurants(false);
      }
    };

    fetchPopular();
    return () => {
      isMounted = false;
    };
  }, []);

  const scrollToHowItWorks = () => {
    const el = document.getElementById('how-it-works');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="landing-redesign">
      {/* ────────────────────────────────────────────────────────────────────── */}
      {/* SECTION 2: HERO SECTION                                                */}
      {/* ────────────────────────────────────────────────────────────────────── */}
      <section className="hero-section">
        {/* Organic fluid swoosh in the top-right background matching reference design */}
        <div className="hero-organic-swoosh" aria-hidden="true"></div>

        <div className="hero-container">
          {/* Left Column: Hero Copy & Actions */}
          <div className="hero-left">
            {/* Playful top rays accent */}
            <div className="hero-sunburst-accent" aria-hidden="true">
              <span></span>
              <span></span>
              <span></span>
            </div>

            <h1 className="hero-title">
              Skip The Queue,<br />
              Not The <span className="highlight-flavor">Flavor.</span>
            </h1>

            <p className="hero-subtitle">
              Discover nearby restaurants, pre-order your food, reserve your table and enjoy a hassle-free dining experience with MunchMate.
            </p>

            <div className="hero-btn-row">
              <Link to="/home" className="btn-order-now">
                <span>Order Now</span>
                <ArrowRight size={18} />
              </Link>
              <button onClick={scrollToHowItWorks} className="btn-learn-more">
                <Play size={14} fill="currentColor" />
                <span>Learn More</span>
              </button>
            </div>
          </div>

          {/* Right Column: Food Showcase */}
          <div className="hero-right">
            {/* "Good Food. No Wait!" handwritten text + arrow */}
            <div className="good-food-annotation">
              <div className="handwritten-text">Good Food.<br />No Wait!</div>
              <svg className="curved-doodle-arrow" viewBox="0 0 100 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M15 15 C 40 40, 60 45, 68 70"
                  stroke="#E8440A"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="1 1"
                />
                <path
                  d="M58 64 L 68 72 L 72 58"
                  stroke="#E8440A"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Food Image Container */}
            <div className="hero-food-display">
              {/* Soft warm backdrop glow behind the food */}
              <div className="hero-food-ambient-glow" aria-hidden="true"></div>

              {LANDING_PAGE_IMAGES.heroFood ? (
                <div className="hero-food-wrapper">
                  <img
                    src={LANDING_PAGE_IMAGES.heroFood}
                    alt="Delicious gourmet burger, crispy french fries, and iced refreshing beverage on a wooden board"
                    className="hero-food-image"
                  />
                  {/* Natural soft shadow under the cutting board */}
                  <div className="hero-food-floor-shadow" aria-hidden="true"></div>
                </div>
              ) : (
                /* Fallback stylized culinary illustration when URL hasn't been pasted yet */
                <div className="hero-food-placeholder">
                  <div className="food-plate-mockup">
                    <div className="food-badge-tag">MunchMate Feast</div>
                    <div className="food-emoji-cluster">
                      <span className="big-emoji burger-emoji" title="Gourmet Burger">🍔</span>
                      <span className="big-emoji fries-emoji" title="Crispy Fries">🍟</span>
                      <span className="big-emoji drink-emoji" title="Chilled Drink">🥤</span>
                    </div>
                    <p className="placeholder-helper-text">
                      <strong>Hero Food Image Placeholder</strong><br />
                      Paste your image URL in <code>LANDING_PAGE_IMAGES.heroFood</code>
                    </p>
                  </div>
                </div>
              )}

              {/* Sparkle accents around food */}
              <div className="food-accent-sparkle top-right-sparkle">
                <span></span><span></span><span></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ────────────────────────────────────────────────────────────────────── */}
      {/* SECTION 3: KEY FEATURES CARD                                           */}
      {/* ────────────────────────────────────────────────────────────────────── */}
      <section className="key-features-section">
        <div className="key-features-card">
          {/* Feature 1 */}
          <div className="feature-item">
            <div className="feature-icon-bubble">
              <Zap size={22} className="feature-svg" />
            </div>
            <div className="feature-text">
              <h3 className="feature-title">Pre-Order Your Food</h3>
              <p className="feature-desc">Choose your favorite dishes and order in advance.</p>
            </div>
          </div>

          <div className="feature-divider" />

          {/* Feature 2 */}
          <div className="feature-item">
            <div className="feature-icon-bubble">
              <Calendar size={22} className="feature-svg" />
            </div>
            <div className="feature-text">
              <h3 className="feature-title">Reserve Your Table</h3>
              <p className="feature-desc">Pick your arrival time &amp; book a table.</p>
            </div>
          </div>

          <div className="feature-divider" />

          {/* Feature 3 */}
          <div className="feature-item">
            <div className="feature-icon-bubble">
              <CreditCard size={22} className="feature-svg" />
            </div>
            <div className="feature-text">
              <h3 className="feature-title">Pay 50% Advance</h3>
              <p className="feature-desc">Secure your order with just 50% payment.</p>
            </div>
          </div>

          <div className="feature-divider" />

          {/* Feature 4 */}
          <div className="feature-item">
            <div className="feature-icon-bubble">
              <CheckCircle2 size={22} className="feature-svg" />
            </div>
            <div className="feature-text">
              <h3 className="feature-title">Enjoy Without Waiting</h3>
              <p className="feature-desc">Arrive and relish your meal!</p>
            </div>
          </div>
        </div>
      </section>

      {/* ────────────────────────────────────────────────────────────────────── */}
      {/* SECTION 4: HOW IT WORKS                                                */}
      {/* ────────────────────────────────────────────────────────────────────── */}
      <section id="how-it-works" className="how-it-works-redesign">
        <div className="how-it-works-container">
          {/* Section Header */}
          <div className="how-header-row">
            <div className="how-header-content">
              <span className="how-pill-badge">How It Works</span>
              <h2 className="how-main-title">A Simple 4-Step Process</h2>
              <div className="how-subtitle-box">
                <p className="how-subtitle">Get your food, your way — quick and easy!</p>
                <svg className="how-doodle-arrow" viewBox="0 0 120 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M10 15 C 45 40, 85 35, 105 18"
                    stroke="#FF7A00"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M96 16 L 106 18 L 104 28"
                    stroke="#FF7A00"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* 4 Steps Row */}
          <div className="steps-flow-row">
            {/* Step 1 */}
            <div className="step-card-box">
              <div className="step-number-bubble">1</div>
              <div className="step-card-inner">
                <div className="step-icon-wrapper">
                  <Search size={28} color="#E8440A" strokeWidth={2.5} />
                </div>
                <h4 className="step-heading">Discover</h4>
                <p className="step-body">Find top restaurants near you.</p>
              </div>
            </div>

            {/* Connecting Arrow */}
            <div className="step-flow-arrow" aria-hidden="true">
              <ChevronRight size={22} />
            </div>

            {/* Step 2 */}
            <div className="step-card-box">
              <div className="step-number-bubble">2</div>
              <div className="step-card-inner">
                <div className="step-icon-wrapper">
                  <Clock size={28} color="#E8440A" strokeWidth={2.5} />
                </div>
                <h4 className="step-heading">Pre-Order</h4>
                <p className="step-body">Select dishes &amp; choose arrival time.</p>
              </div>
            </div>

            {/* Connecting Arrow */}
            <div className="step-flow-arrow" aria-hidden="true">
              <ChevronRight size={22} />
            </div>

            {/* Step 3 */}
            <div className="step-card-box">
              <div className="step-number-bubble">3</div>
              <div className="step-card-inner">
                <div className="step-icon-wrapper">
                  <CreditCard size={28} color="#E8440A" strokeWidth={2.5} />
                </div>
                <h4 className="step-heading">Pay</h4>
                <p className="step-body">Pay 50% advance securely.</p>
              </div>
            </div>

            {/* Connecting Arrow */}
            <div className="step-flow-arrow" aria-hidden="true">
              <ChevronRight size={22} />
            </div>

            {/* Step 4 */}
            <div className="step-card-box">
              <div className="step-number-bubble">4</div>
              <div className="step-card-inner">
                <div className="step-icon-wrapper">
                  <Smile size={28} color="#E8440A" strokeWidth={2.5} />
                </div>
                <h4 className="step-heading">Dine Happy</h4>
                <p className="step-body">Arrive and enjoy your meal!</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ────────────────────────────────────────────────────────────────────── */}
      {/* SECTION 5: POPULAR RESTAURANTS                                         */}
      {/* ────────────────────────────────────────────────────────────────────── */}
      <section className="popular-restaurants-section">
        <div className="popular-restaurants-container">
          {/* Header Row with Title + View All button */}
          <div className="popular-header-row">
            <div className="popular-title-box">
              <h2 className="popular-main-title">Popular Restaurants</h2>
              <p className="popular-subtitle">Explore top-rated restaurants near you</p>
            </div>
            <Link to="/home" className="btn-view-all">
              <span>View All</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          {/* Restaurant Grid */}
          <div className="popular-grid">
            {restaurants.map((rest, index) => {
              // Determine card image:
              // 1. Restaurant's cover image from DB
              // 2. User configured image from LANDING_PAGE_IMAGES.restaurants
              // 3. Graceful culinary placeholder
              const fallbackKey = rest.imageKey || Object.keys(LANDING_PAGE_IMAGES.restaurants)[index % 4];
              const customUrl = LANDING_PAGE_IMAGES.restaurants[fallbackKey];
              const cardImage = rest.coverImage || customUrl;

              const rating = rest.rating || 4.7;
              const cuisineText = Array.isArray(rest.cuisine)
                ? rest.cuisine.join(', ')
                : (rest.cuisine || 'Multi-Cuisine');
              const prepTimeText = rest.preparationTime
                ? `${rest.preparationTime} min`
                : '15-25 min';

              return (
                <div
                  key={rest._id || index}
                  className="pop-restaurant-card"
                  onClick={() => {
                    if (rest._id && !rest._id.startsWith('default-')) {
                      navigate(`/restaurant/${rest._id}`);
                    } else {
                      navigate('/home');
                    }
                  }}
                >
                  {/* Image & Floating Rating Badge */}
                  <div className="pop-card-img-wrapper">
                    {cardImage ? (
                      <img
                        src={cardImage}
                        alt={rest.restaurantName}
                        className="pop-card-img"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          const ph = e.currentTarget.parentElement.querySelector('.pop-card-img-fallback');
                          if (ph) ph.style.display = 'flex';
                        }}
                      />
                    ) : null}

                    <div
                      className="pop-card-img-fallback"
                      style={{ display: cardImage ? 'none' : 'flex' }}
                    >
                      <span className="pop-food-icon">{rest.defaultIcon || '🍽️'}</span>
                      <span className="pop-placeholder-hint">Add Image URL</span>
                    </div>

                    {/* Rating Pill */}
                    <div className="pop-rating-badge">
                      <Star size={13} fill="#FFA800" color="#FFA800" />
                      <span>{rating}</span>
                    </div>
                  </div>

                  {/* Card Bottom Meta */}
                  <div className="pop-card-body">
                    <div className="pop-card-info">
                      <h3 className="pop-restaurant-name">{rest.restaurantName}</h3>
                      <p className="pop-restaurant-meta">
                        {cuisineText} • {prepTimeText}
                      </p>
                    </div>

                    {/* Circular Action Button */}
                    <button
                      className="pop-arrow-btn"
                      aria-label={`View ${rest.restaurantName}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (rest._id && !rest._id.startsWith('default-')) {
                          navigate(`/restaurant/${rest._id}`);
                        } else {
                          navigate('/home');
                        }
                      }}
                    >
                      <ArrowRight size={17} color="#ffffff" strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ────────────────────────────────────────────────────────────────────── */}
      {/* SECTION 6: REAL-TIME ORDER TRACKING BANNER                              */}
      {/* ────────────────────────────────────────────────────────────────────── */}
      <section className="tracking-banner-section">
        <div className="tracking-banner">
          {/* Background Decorative Food Graphics */}
          <div className="banner-doodle-bg" aria-hidden="true">
            {/* Pizza doodle */}
            <svg className="doodle-pizza" viewBox="0 0 100 100" fill="currentColor">
              <path d="M50 10 L85 85 C 65 92, 35 92, 15 85 Z" opacity="0.15" />
              <circle cx="50" cy="50" r="5" opacity="0.25" />
              <circle cx="40" cy="65" r="4" opacity="0.25" />
              <circle cx="62" cy="60" r="4.5" opacity="0.25" />
            </svg>
            {/* Fries doodle */}
            <svg className="doodle-fries" viewBox="0 0 100 100" fill="currentColor">
              <path d="M25 45 L35 90 L65 90 L75 45 Z" opacity="0.15" />
              <rect x="35" y="20" width="6" height="30" rx="3" opacity="0.2" />
              <rect x="47" y="15" width="6" height="35" rx="3" opacity="0.2" />
              <rect x="59" y="22" width="6" height="28" rx="3" opacity="0.2" />
            </svg>
            {/* Burger doodle */}
            <svg className="doodle-burger" viewBox="0 0 100 100" fill="currentColor">
              <path d="M20 50 C20 30, 80 30, 80 50 Z" opacity="0.15" />
              <rect x="18" y="55" width="64" height="8" rx="4" opacity="0.2" />
              <path d="M22 68 C22 78, 78 78, 78 68 Z" opacity="0.15" />
            </svg>
          </div>

          <div className="tracking-banner-content">
            {/* Left Box: Headline & CTA */}
            <div className="tracking-left">
              <div className="tracking-sparkle-mark" aria-hidden="true">
                <span></span><span></span><span></span>
              </div>

              <h2 className="tracking-title">Track Your Order<br />in Real-Time</h2>
              <p className="tracking-desc">
                Know exactly when your food is ready with live preparation updates.
              </p>

              <Link to="/home" className="btn-start-ordering">
                <span>Start Ordering</span>
                <ArrowRight size={18} />
              </Link>
            </div>

            {/* Center / Right: Realistic Smartphone Mockup */}
            <div className="tracking-phone-container">
              {LANDING_PAGE_IMAGES.trackingMockup ? (
                <img
                  src={LANDING_PAGE_IMAGES.trackingMockup}
                  alt="Real-time order tracking smartphone screen"
                  className="custom-phone-mockup-img"
                />
              ) : (
                /* High-fidelity CSS & HTML Smartphone Mockup matching reference */
                <div className="smartphone-frame">
                  {/* Phone Speaker Notch */}
                  <div className="phone-notch">
                    <span className="speaker-bar" />
                    <span className="camera-lens" />
                  </div>

                  {/* Phone Inner Screen */}
                  <div className="phone-screen">
                    <div className="phone-screen-header">
                      <h3>Order Status</h3>
                    </div>

                    <div className="timeline-track">
                      {/* Step 1: Order Placed */}
                      <div className="timeline-step step-completed">
                        <div className="step-marker completed-marker">
                          <Check size={14} strokeWidth={3} />
                        </div>
                        <div className="step-info">
                          <h4 className="step-name">Order Placed</h4>
                          <span className="step-time">10:24 AM</span>
                        </div>
                      </div>

                      {/* Connecting Line 1 */}
                      <div className="step-line active-line" />

                      {/* Step 2: Preparing Your Food */}
                      <div className="timeline-step step-current">
                        <div className="step-marker current-marker">
                          <ChefHat size={15} strokeWidth={2.4} />
                        </div>
                        <div className="step-info">
                          <h4 className="step-name">Preparing Your Food</h4>
                          <span className="step-time">10:27 AM</span>
                        </div>
                      </div>

                      {/* Connecting Line 2 */}
                      <div className="step-line" />

                      {/* Step 3: Ready for Pickup */}
                      <div className="timeline-step step-upcoming">
                        <div className="step-marker upcoming-marker">
                          <ShoppingBag size={14} />
                        </div>
                        <div className="step-info">
                          <h4 className="step-name">Ready for Pickup</h4>
                        </div>
                      </div>

                      {/* Connecting Line 3 */}
                      <div className="step-line" />

                      {/* Step 4: Enjoy Your Meal */}
                      <div className="timeline-step step-upcoming">
                        <div className="step-marker upcoming-marker">
                          <PartyPopper size={14} />
                        </div>
                        <div className="step-info">
                          <h4 className="step-name">Enjoy Your Meal 🎉</h4>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Brand Badge & Tagline */}
            <div className="tracking-right-brand">
              <div className="tracking-brand-text">
                <h3>MunchMate</h3>
                <p>— Eat Smart. Live Happy. —</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
