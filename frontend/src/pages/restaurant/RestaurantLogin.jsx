import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import '../../styles/Auth.css';
import '../../styles/global.css';

const RestaurantLogin = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData]       = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading]          = useState(false);
  const [error, setError]              = useState('');

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      return setError('Please enter your email and password');
    }

    try {
      setLoading(true);
      setError('');

      const user = await login(formData.email, formData.password);

      // Only allow restaurant owners to log in here
      if (user.role !== 'restaurantOwner') {
        return setError('This login is for restaurant owners only. Please use the customer login.');
      }

      // Redirect to dashboard — App.jsx will handle the setup check
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        {/* ─── Left Panel — Restaurant Theme (dark) ─────────────────────────── */}
        <div className="auth-left restaurant-theme">
          <div className="auth-left-logo">
            {/* ADD YOUR LOGO IMAGE HERE */}
            <span style={{ fontSize: '2rem' }}>🍔</span>
            <span className="auth-left-logo-text">MunchMate</span>
          </div>

          {/* ADD YOUR RESTAURANT ILLUSTRATION HERE */}
          <div className="auth-illustration">🏪</div>

          <h2>Restaurant Partner</h2>
          <p>Sign in to manage your restaurant on MunchMate. View orders, manage your menu, and grow your business.</p>
        </div>

        {/* ─── Right Form Panel ─────────────────────────────────────────────── */}
        <div className="auth-right">
          {/* Login | Register tab switcher */}
          <div className="auth-tabs">
            <button className="auth-tab active">Login</button>
            <Link to="/restaurant/register" style={{ flex: 1, textDecoration: 'none' }}>
              <button className="auth-tab" style={{ width: '100%' }}>Register</button>
            </Link>
          </div>

          <h2>Owner Sign In</h2>
          <p className="auth-subtitle">Access your restaurant management dashboard.</p>

          {error && <div className="auth-error">⚠️ {error}</div>}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                name="email"
                className="form-input"
                placeholder="owner@restaurant.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  className="form-input"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  style={{ paddingRight: '2.5rem' }}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute', right: '0.75rem', top: '50%',
                    transform: 'translateY(-50%)', background: 'none',
                    border: 'none', cursor: 'pointer', color: 'var(--text-muted)',
                  }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading ? 'Signing In...' : 'Login'}
            </button>
          </form>

          <div className="auth-divider">or</div>

          <button className="google-btn" onClick={() => alert('Google Sign-In coming soon!')}>
            {/* ADD YOUR GOOGLE ICON HERE */}
            <span className="google-icon">G</span>
            Continue with Google
          </button>

          {/* Links */}
          <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            New restaurant?{' '}
            <Link to="/restaurant/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              Register here
            </Link>
          </p>

          <p style={{ textAlign: 'center', marginTop: '0.5rem', fontSize: '0.8rem' }}>
            <Link to="/login" style={{ color: 'var(--text-muted)' }}>
              ← Back to Customer Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RestaurantLogin;
