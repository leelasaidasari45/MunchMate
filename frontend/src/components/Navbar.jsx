import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, Menu, X, User, LogOut, ArrowRight, ChefHat } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import '../styles/Navbar.css';

// ----------------------------------------------------------------------------
// 📷 LOGO IMAGE URL CONFIGURATION
// If you have a custom logo image URL, paste it here. If left empty,
// the SVG chef hat badge matching the reference design is displayed.
// ----------------------------------------------------------------------------
const CUSTOM_LOGO_IMAGE = "https://i.ibb.co/TB9BGkcc/Munch-Mate-Smart-Dining-Logo.png";

const Navbar = () => {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  const handleHowItWorksClick = (e) => {
    if (location.pathname === '/') {
      e.preventDefault();
      const el = document.getElementById('how-it-works');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate('/#how-it-works');
    }
    setMenuOpen(false);
  };

  const isHomeActive = location.pathname === '/';
  const isRestaurantsActive =
    location.pathname === '/home' || location.pathname.startsWith('/restaurant/');
  const isAboutActive = location.pathname === '/about';

  return (
    <header className="navbar-wrapper">
      <nav className="navbar">
        <div className="navbar-container">
          {/* Logo & Brand */}
          <Link to="/" className="navbar-logo">
            {CUSTOM_LOGO_IMAGE ? (
              <img
                src={CUSTOM_LOGO_IMAGE}
                alt="MunchMate"
                className="logo-img"
                onError={(e) => {
                  // Fallback to chef hat icon if image fails to load
                  e.currentTarget.style.display = 'none';
                  const fallback = e.currentTarget.parentElement.querySelector('.logo-icon-fallback');
                  if (fallback) fallback.style.display = 'flex';
                }}
              />
            ) : null}
            <div className="logo-icon-fallback" style={{ display: CUSTOM_LOGO_IMAGE ? 'none' : 'flex' }}>
              <div className="logo-badge-icon">
                <ChefHat size={22} color="#E8440A" strokeWidth={2.2} />
              </div>
              <span className="logo-text">MunchMate</span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <div className="navbar-links">
            <Link to="/" className={`nav-link ${isHomeActive ? 'active' : ''}`}>
              Home
              {isHomeActive && <span className="active-indicator" />}
            </Link>
            <Link to="/home" className={`nav-link ${isRestaurantsActive ? 'active' : ''}`}>
              Restaurants
              {isRestaurantsActive && <span className="active-indicator" />}
            </Link>
            <a href="#how-it-works" onClick={handleHowItWorksClick} className="nav-link">
              How It Works
            </a>
            <Link to="/about" className={`nav-link ${isAboutActive ? 'active' : ''}`}>
              About
              {isAboutActive && <span className="active-indicator" />}
            </Link>
          </div>

          {/* Right side — Actions */}
          <div className="navbar-actions">
            {user ? (
              <>
                {/* Cart icon for customer */}
                {user.role === 'customer' && (
                  <Link to="/cart" className="cart-btn" aria-label="Cart">
                    <ShoppingCart size={20} />
                    {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                  </Link>
                )}

                {/* Profile menu dropdown */}
                <div className="user-menu">
                  <button className="user-btn" aria-label="User Menu">
                    <User size={18} />
                    <span>{user.name ? user.name.split(' ')[0] : 'Account'}</span>
                  </button>
                  <div className="dropdown">
                    {user.role === 'customer' ? (
                      <Link to="/profile" className="dropdown-item">My Profile</Link>
                    ) : (
                      <Link to="/dashboard" className="dropdown-item">Dashboard</Link>
                    )}
                    <button onClick={handleLogout} className="dropdown-item logout-item">
                      <LogOut size={14} /> Logout
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="nav-login-link">
                  Login
                </Link>
                <Link to="/register" className="btn-get-started">
                  <span>Get Started</span>
                  <ArrowRight size={16} />
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            className="mobile-menu-btn"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu Dropdown */}
        {menuOpen && (
          <div className="mobile-menu">
            <Link to="/" className={`mobile-link ${isHomeActive ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
              Home
            </Link>
            <Link to="/home" className={`mobile-link ${isRestaurantsActive ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
              Restaurants
            </Link>
            <a href="#how-it-works" className="mobile-link" onClick={handleHowItWorksClick}>
              How It Works
            </a>
            <Link to="/about" className={`mobile-link ${isAboutActive ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
              About
            </Link>
            <Link to="/contact" className="mobile-link" onClick={() => setMenuOpen(false)}>
              Contact
            </Link>

            <div className="mobile-menu-divider" />

            {user ? (
              <>
                {user.role === 'customer' && (
                  <Link to="/cart" className="mobile-link cart-link" onClick={() => setMenuOpen(false)}>
                    <ShoppingCart size={18} /> Cart ({cartCount})
                  </Link>
                )}
                <Link
                  to={user.role === 'customer' ? '/profile' : '/dashboard'}
                  className="mobile-link"
                  onClick={() => setMenuOpen(false)}
                >
                  <User size={18} /> {user.role === 'customer' ? 'My Profile' : 'Dashboard'}
                </Link>
                <button onClick={handleLogout} className="mobile-link mobile-logout">
                  <LogOut size={16} /> Logout
                </button>
              </>
            ) : (
              <div className="mobile-auth-actions">
                <Link to="/login" className="mobile-btn-outline" onClick={() => setMenuOpen(false)}>
                  Login
                </Link>
                <Link to="/register" className="mobile-btn-primary" onClick={() => setMenuOpen(false)}>
                  Get Started →
                </Link>
              </div>
            )}
          </div>
        )}
      </nav>
    </header>
  );
};

export default Navbar;
