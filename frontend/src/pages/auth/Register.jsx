import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import '../../styles/Auth.css';
import '../../styles/global.css';

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword]        = useState(false);
  const [showConfirmPass, setShowConfirmPass]  = useState(false);
  const [loading, setLoading]                  = useState(false);
  const [error, setError]                      = useState('');

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  // Client-side validation — backend also validates everything
  const validate = () => {
    if (!formData.name.trim())                   return 'Full name is required';
    if (!formData.email.trim())                  return 'Email is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
                                                  return 'Please enter a valid email';
    if (!/^[0-9]{10}$/.test(formData.mobile))    return 'Mobile must be a 10-digit number';
    if (formData.password.length < 6)            return 'Password must be at least 6 characters';
    if (formData.password !== formData.confirmPassword)
                                                  return 'Passwords do not match';
    return null; // No errors
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationError = validate();
    if (validationError) return setError(validationError);

    try {
      setLoading(true);
      setError('');

      // Call register from AuthContext — hits POST /api/auth/register with role: "customer"
      await register({ ...formData, role: 'customer' });

      // After registration, redirect to home
      navigate('/home');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        {/* ─── Left Branding Panel ──────────────────────────────────────────── */}
        <div className="auth-left">
          <div className="auth-left-logo">
            {/* ADD YOUR LOGO IMAGE HERE */}
            <span style={{ fontSize: '2rem' }}>🍔</span>
            <span className="auth-left-logo-text">MunchMate</span>
          </div>

          {/* ADD YOUR HERO ILLUSTRATION HERE */}
          <div className="auth-illustration">🙉</div>

          <h2>Join MunchMate!</h2>
          <p>Pre-order your food, book a table, and skip the waiting.</p>
        </div>

        {/* ─── Right Form Panel ─────────────────────────────────────────────── */}
        <div className="auth-right">
          {/* Login | Register tab switcher */}
          <div className="auth-tabs">
            <Link to="/login" style={{ flex: 1, textDecoration: 'none' }}>
              <button className="auth-tab" style={{ width: '100%' }}>Login</button>
            </Link>
            <button className="auth-tab active">Register</button>
          </div>

          <h2>Create Account</h2>
          <p className="auth-subtitle">Fill in your details to get started.</p>

          {error && <div className="auth-error">⚠️ {error}</div>}

          <form className="auth-form" onSubmit={handleSubmit}>
            {/* Full Name */}
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                name="name"
                className="form-input"
                placeholder="Rahul Kumar"
                value={formData.name}
                onChange={handleChange}
                autoComplete="name"
              />
            </div>

            {/* Email + Mobile in a row */}
            <div className="auth-form-row">
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  name="email"
                  className="form-input"
                  placeholder="you@example.com"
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
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <div className="auth-divider">or</div>

          <button className="google-btn" onClick={() => alert('Google Sign-In coming soon!')}>
            {/* ADD YOUR GOOGLE ICON HERE */}
            <span className="google-icon">G</span>
            Continue with Google
          </button>

          <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              Sign in
            </Link>
          </p>

          {/* Restaurant owner redirect button */}
          <div style={{ marginTop: '1.25rem', borderTop: '1px solid var(--border)', paddingTop: '1.25rem' }}>
            <Link to="/restaurant/login">
              <button
                type="button"
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1.5px solid var(--secondary)',
                  borderRadius: 'var(--radius-sm)',
                  background: 'transparent',
                  color: 'var(--secondary)',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  transition: 'background 0.2s, color 0.2s',
                }}
                onMouseEnter={e => { e.target.style.background = 'var(--secondary)'; e.target.style.color = '#fff'; }}
                onMouseLeave={e => { e.target.style.background = 'transparent'; e.target.style.color = 'var(--secondary)'; }}
              >
                🏪 Restaurant Owner? Login Here
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
