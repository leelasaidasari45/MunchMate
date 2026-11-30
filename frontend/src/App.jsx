import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Loader from './components/Loader';

// ─── Layouts ──────────────────────────────────────────────────────────────────
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

// ─── Customer Pages ───────────────────────────────────────────────────────────
import LandingPage from './pages/customer/LandingPage';
import Home from './pages/customer/Home';
import RestaurantDetails from './pages/customer/RestaurantDetails';
import Cart from './pages/customer/Cart';
import Booking from './pages/customer/Booking';
import Payment from './pages/customer/Payment';
import OrderStatus from './pages/customer/OrderStatus';
import Profile from './pages/customer/Profile';
import About from './pages/customer/About';
import Contact from './pages/customer/Contact';

// ─── Auth Pages ───────────────────────────────────────────────────────────────
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// ─── Restaurant Pages ─────────────────────────────────────────────────────────
import RestaurantLanding from './pages/restaurant/RestaurantLanding';
import RestaurantLogin from './pages/restaurant/RestaurantLogin';
import RestaurantRegister from './pages/restaurant/RestaurantRegister';
import RestaurantSetup from './pages/restaurant/RestaurantSetup';
import Dashboard from './pages/restaurant/Dashboard';
import MenuManagement from './pages/restaurant/MenuManagement';
import OrderManagement from './pages/restaurant/OrderManagement';
import OrdersHistory from './pages/restaurant/OrdersHistory';
import RestaurantProfile from './pages/restaurant/RestaurantProfile';
import TableManagement from './pages/restaurant/TableManagement';
import DashboardLayout from './components/restaurant/DashboardLayout';

// ─── Layout Wrappers ──────────────────────────────────────────────────────────
// Pages that show the customer Navbar + Footer
const CustomerLayout = ({ children }) => (
  <>
    <Navbar />
    <main className="main-content">{children}</main>
    <Footer />
  </>
);

// 404 Page
const NotFound = () => (
  <div style={{ textAlign: 'center', padding: '6rem 2rem' }}>
    <h1 style={{ fontSize: '5rem', color: '#E8440A' }}>404</h1>
    <h2>Page Not Found</h2>
    <p>The page you're looking for doesn't exist.</p>
    <a href="/" style={{ color: '#E8440A', fontWeight: 600 }}>← Go Home</a>
  </div>
);

function App() {
  const { loading } = useAuth();

  // While checking saved login state, show a full-page loader
  if (loading) return <Loader />;

  return (
    <Routes>
      {/* ─── Public Customer Routes (with Navbar + Footer) ─── */}
      <Route path="/" element={<CustomerLayout><LandingPage /></CustomerLayout>} />
      <Route path="/home" element={<CustomerLayout><Home /></CustomerLayout>} />
      <Route path="/about" element={<CustomerLayout><About /></CustomerLayout>} />
      <Route path="/contact" element={<CustomerLayout><Contact /></CustomerLayout>} />
      <Route path="/restaurant/:id" element={<CustomerLayout><RestaurantDetails /></CustomerLayout>} />

      {/* ─── Auth Routes ─── */}
      <Route path="/login" element={<CustomerLayout><Login /></CustomerLayout>} />
      <Route path="/register" element={<CustomerLayout><Register /></CustomerLayout>} />

      {/* ─── Protected Customer Routes ─── */}
      <Route
        path="/cart"
        element={
          <ProtectedRoute role="customer" redirectTo="/login">
            <CustomerLayout><Cart /></CustomerLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/booking"
        element={
          <ProtectedRoute role="customer" redirectTo="/login">
            <CustomerLayout><Booking /></CustomerLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/payment"
        element={
          <ProtectedRoute role="customer" redirectTo="/login">
            <CustomerLayout><Payment /></CustomerLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/order/:id"
        element={
          <ProtectedRoute role="customer" redirectTo="/login">
            <CustomerLayout><OrderStatus /></CustomerLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute role="customer" redirectTo="/login">
            <CustomerLayout><Profile /></CustomerLayout>
          </ProtectedRoute>
        }
      />

      {/* ─── Restaurant Public Routes ─── */}
      <Route path="/restaurant-partner" element={<CustomerLayout><RestaurantLanding /></CustomerLayout>} />
      <Route path="/restaurant/login" element={<RestaurantLogin />} />
      <Route path="/restaurant/register" element={<RestaurantRegister />} />

      {/* ─── Restaurant Setup (owner must complete before dashboard) ─── */}
      <Route
        path="/restaurant/setup"
        element={
          <ProtectedRoute role="restaurantOwner" redirectTo="/restaurant/login">
            <RestaurantSetup />
          </ProtectedRoute>
        }
      />

      {/* ─── Restaurant Dashboard Routes ─── */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute role="restaurantOwner" redirectTo="/restaurant/login">
            <DashboardLayout><Dashboard /></DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/menu"
        element={
          <ProtectedRoute role="restaurantOwner" redirectTo="/restaurant/login">
            <DashboardLayout><MenuManagement /></DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/orders"
        element={
          <ProtectedRoute role="restaurantOwner" redirectTo="/restaurant/login">
            <DashboardLayout><OrderManagement /></DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/history"
        element={
          <ProtectedRoute role="restaurantOwner" redirectTo="/restaurant/login">
            <DashboardLayout><OrdersHistory /></DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/tables"
        element={
          <ProtectedRoute role="restaurantOwner" redirectTo="/restaurant/login">
            <DashboardLayout><TableManagement /></DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/profile"
        element={
          <ProtectedRoute role="restaurantOwner" redirectTo="/restaurant/login">
            <DashboardLayout><RestaurantProfile /></DashboardLayout>
          </ProtectedRoute>
        }
      />

      {/* ─── 404 ─── */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;

