import { useState, useEffect, createContext, useContext } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  UtensilsCrossed,
  CalendarDays,
  History,
  Grid,
  Store,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Bell,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getMyRestaurant, toggleRestaurantAvailability } from '../../services/api';
import socket from '../../services/socket';
import Loader from '../Loader';
import '../../styles/RestaurantDashboard.css';

// Context so child dashboard pages can easily access the restaurant data & refresh function
const RestaurantContext = createContext(null);
export const useRestaurant = () => useContext(RestaurantContext);

const DashboardLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [newOrderNotice, setNewOrderNotice] = useState(null);

  // Fetch restaurant profile
  const fetchRestaurant = async () => {
    try {
      setLoading(true);
      const { data } = await getMyRestaurant();
      setRestaurant(data);
    } catch (err) {
      if (err.response?.status === 404) {
        // Needs initial setup
        navigate('/restaurant/setup');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurant();
  }, []);

  // Socket.IO Room for Live Restaurant Orders
  useEffect(() => {
    if (!restaurant?._id) return;

    const token = localStorage.getItem('munchmate_token');
    socket.auth = { token };

    if (!socket.connected) {
      socket.connect();
    }

    socket.emit('join-restaurant', restaurant._id);

    const handleNewOrder = (data) => {
      setNewOrderNotice(`New Order #${data.orderId.slice(-6).toUpperCase()} received for ${data.arrivalTime}!`);
      setTimeout(() => setNewOrderNotice(null), 8000);
    };

    socket.on('new-order', handleNewOrder);
    socket.on('order-updated', (data) => {
      // Refresh restaurant orders if needed
    });

    return () => {
      socket.emit('leave-restaurant', restaurant._id);
      socket.off('new-order', handleNewOrder);
    };
  }, [restaurant?._id]);

  const handleToggleAvailability = async () => {
    if (!restaurant) return;
    try {
      setToggling(true);
      await toggleRestaurantAvailability(restaurant._id);
      setRestaurant((prev) => ({ ...prev, isAvailable: !prev.isAvailable }));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to toggle restaurant status.');
    } finally {
      setToggling(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/restaurant/login');
  };

  if (loading || !restaurant) return <Loader />;

  return (
    <RestaurantContext.Provider value={{ restaurant, fetchRestaurant }}>
      <div className="dash-shell">
        {/* ─── Dark Navy Sidebar ────────────────────────────────────────────── */}
        <aside className={`dash-sidebar ${mobileMenuOpen ? 'open' : ''}`}>
          <div className="dash-brand">
            <div className="dash-brand-logo">
              <span>🍽️</span> MunchMate
            </div>
            <span className="dash-partner-tag">Partner</span>
          </div>

          <nav className="dash-nav-links">
            <NavLink
              to="/dashboard"
              end
              className={({ isActive }) => `dash-nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              <LayoutDashboard size={18} />
              <span>Overview</span>
            </NavLink>

            <NavLink
              to="/dashboard/orders"
              className={({ isActive }) => `dash-nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              <CalendarDays size={18} />
              <span>Live Orders</span>
            </NavLink>

            <NavLink
              to="/dashboard/history"
              className={({ isActive }) => `dash-nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              <History size={18} />
              <span>Order History</span>
            </NavLink>

            <NavLink
              to="/dashboard/menu"
              className={({ isActive }) => `dash-nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              <UtensilsCrossed size={18} />
              <span>Menu Items</span>
            </NavLink>

            <NavLink
              to="/dashboard/tables"
              className={({ isActive }) => `dash-nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              <Grid size={18} />
              <span>Tables</span>
            </NavLink>

            <NavLink
              to="/dashboard/profile"
              className={({ isActive }) => `dash-nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              <Store size={18} />
              <span>Restaurant Profile</span>
            </NavLink>
          </nav>

          <div className="dash-sidebar-footer">
            {/* Open / Closed Availability Toggle */}
            <div className="dash-status-toggle">
              <div className="status-dot-label">
                <span className={`status-dot ${restaurant?.isAvailable ? 'open' : 'closed'}`}></span>
                <span>{restaurant?.isAvailable ? 'Taking Orders' : 'Store Paused'}</span>
              </div>
              <button
                type="button"
                className="toggle-switch-btn"
                disabled={toggling}
                onClick={handleToggleAvailability}
              >
                {restaurant?.isAvailable ? 'Close' : 'Open'}
              </button>
            </div>

            {/* Owner Info & Logout */}
            <div className="dash-user-row">
              <div className="dash-user-info">
                <div className="dash-user-avatar">
                  {user?.name ? user.name.charAt(0).toUpperCase() : 'O'}
                </div>
                <div>
                  <div className="dash-user-name">{user?.name}</div>
                  <div className="dash-user-role">Manager</div>
                </div>
              </div>

              <button
                type="button"
                className="dash-logout-btn"
                title="Sign out of Dashboard"
                onClick={handleLogout}
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </aside>

        {/* ─── Main Content Canvas ──────────────────────────────────────────── */}
        <div className="dash-main-canvas">
          {/* Top Bar */}
          <header className="dash-top-header">
            <button
              className="mobile-dash-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            <div className="dash-header-title">
              <h2>{restaurant?.restaurantName || 'Restaurant Portal'}</h2>
            </div>

            <div className="dash-header-actions">
              {restaurant?._id && (
                <a
                  href={`/restaurant/${restaurant._id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="view-live-site-link"
                >
                  <ExternalLink size={15} /> View Customer Menu
                </a>
              )}
            </div>
          </header>

          {/* Real-time Order Alert Notification */}
          {newOrderNotice && (
            <div
              style={{
                background: '#FEF3C7',
                borderBottom: '1px solid #FCD34D',
                padding: '0.75rem 2rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem',
                color: '#92400E',
                fontWeight: 700,
                fontSize: '0.9rem',
              }}
            >
              <Bell size={18} /> {newOrderNotice}
            </div>
          )}

          {/* Page Body */}
          <div className="dash-page-body">{children}</div>
        </div>
      </div>
    </RestaurantContext.Provider>
  );
};

export default DashboardLayout;

