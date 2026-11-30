import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import '../../styles/Auth.css';
import '../../styles/global.css';

const RestaurantRegister = () => {
  const navigate  = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword]       = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [loading, setLoading]                 = useState(false);
  const [error, setError]                     = useState('');

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const validate = () => {
    if (!formData.name.trim())                   return 'Owner name is required';
    if (!formData.email.trim())                  return 'Email is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
                                                  return 'Please enter a valid email';
    if (!/^[0-9]{10}$/.test(formData.mobile))    return 'Mobile must be a 10-digit number';
    if (formData.password.length < 6)            return 'Password must be at least 6 characters';
    if (formData.password !== formData.confirmPassword)
                                                  return 'Passwords do not match';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationError = validate();
    if (validationError) return setError(validationError);

    try {
      setLoading(true);
      setError('');

      // Register with role: "restaurantOwner"
      await register({ ...formData, role: 'restaurantOwner' });

      // After registration, redirect to restaurant setup
      // The owner must complete setup before accessing the dashboard
      navigate('/restaurant/setup');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        {/* ─── Left Panel ───────────────────────────────────────────────────── */}
        <div className="auth-left restaurant-theme">
          <div className="auth-left-logo">
            {/* ADD YOUR LOGO IMAGE HERE */}
            <span style={{ fontSize: '2rem' }}>🍔</span>
            <span className="auth-left-logo-text">MunchMate</span>
          </div>

          {/* ADD YOUR RESTAURANT ILLUSTRATION HERE */}
          <div className="auth-illustration">🏪</div>

          <h2>Grow Your Restaurant</h2>
          <p>Join MunchMate and receive scheduled pre-orders. Plan your kitchen, manage tables, and serve customers better.</p>
        </div>

        {/* ─── Right Form Panel ─────────────────────────────────────────────── */}
        <div className="auth-right">
          {/* Login | Register tabs */}
          <div className="auth-tabs">
            <Link to="/restaurant/login" style={{ flex: 1, textDecoration: 'none' }}>
              <button className="auth-tab" style={{ width: '100%' }}>Login</button>
            </Link>
            <button className="auth-tab active">Register</button>
          </div>

          <h2>Create Owner Account</h2>
          <p className="auth-subtitle">Register to manage your restaurant on MunchMate.</p>

          {error && <div className="auth-error">⚠️ {error}</div>}

          <form className="auth-form" onSubmit={handleSubmit}>
            {/* Owner Name */}
            <div className="form-group">
              <label className="form-label">Owner Full Name</label>
              <input
                type="text"
                name="name"
                className="form-input"
                placeholder="Amit Sharma"
                value={formData.name}
                onChange={handleChange}
                autoComplete="name"
              />
            </div>

            {/* Email + Mobile */}
            <div className="auth-form-row">
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  name="email"
                  className="form-input"
                  placeholder="amit@restaurant.com"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Mobile Number</label>
                <input
                  type="tel"
                  name="mobile"
                  className="form-input"
                  placeholder="9876543210"
                  value={formData.mobile}
                  onChange={handleChange}
                  maxLength={10}
                  autoComplete="tel"
                />
              </div>
            </div>

            {/* Password */}
            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  className="form-input"
                  placeholder="Minimum 6 characters"
                  value={formData.password}
                  onChange={handleChange}
                  style={{ paddingRight: '2.5rem' }}
                  autoComplete="new-password"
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

            {/* Confirm Password */}
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showConfirmPass ? 'text' : 'password'}
                  name="confirmPassword"
                  className="form-input"
                  placeholder="Repeat your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  style={{ paddingRight: '2.5rem' }}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPass(!showConfirmPass)}
                  style={{
                    position: 'absolute', right: '0.75rem', top: '50%',
                    transform: 'translateY(-50%)', background: 'none',
                    border: 'none', cursor: 'pointer', color: 'var(--text-muted)',
                  }}
                >
                  {showConfirmPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading ? 'Creating Account...' : 'Register as Restaurant Owner'}
            </button>
          </form>

          <div className="auth-divider">or</div>

          <button className="google-btn" onClick={() => alert('Google Sign-In coming soon!')}>
            {/* ADD YOUR GOOGLE ICON HERE */}
            <span className="google-icon">G</span>
            Continue with Google
          </button>

          <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Already registered?{' '}
            <Link to="/restaurant/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RestaurantRegister;
