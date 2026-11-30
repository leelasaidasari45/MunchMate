import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import '../../styles/Auth.css';
import '../../styles/global.css';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  // Form state
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Handle input changes — single handler for all fields
  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError(''); // Clear error when user starts typing
  };

  // Form submission
  const handleSubmit = async (e) => {
    e.preventDefault(); // Prevent page reload

    // Frontend validation (backend also validates — this is just for quick UX feedback)
    if (!formData.email || !formData.password) {
      return setError('Please enter your email and password');
    }

    try {
      setLoading(true);
      setError('');

      // Call login function from AuthContext — it hits POST /api/auth/login
      const user = await login(formData.email, formData.password);

      // Redirect based on user role
      if (user.role === 'restaurantOwner') {
        navigate('/dashboard');
      } else {
        navigate('/home');
      }
    } catch (err) {
      // Show the error message from the backend
      setError(err.response?.data?.message || 'Login failed. Please try again.');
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
          <div className="auth-illustration">🙊</div>

          <h2>Welcome Back!</h2>
          <p>Sign in to continue ordering your favourite food.</p>
        </div>

        {/* ─── Right Form Panel ─────────────────────────────────────────────── */}
        <div className="auth-right">
          {/* Login | Register tab switcher */}
          <div className="auth-tabs">
            <button className="auth-tab active">Login</button>
            <Link to="/register" style={{ flex: 1, textDecoration: 'none' }}>
              <button className="auth-tab" style={{ width: '100%' }}>Register</button>
            </Link>
          </div>

          <h2>Sign In</h2>
          <p className="auth-subtitle">Welcome back! Please enter your details.</p>

          {/* Error message */}
          {error && <div className="auth-error">⚠️ {error}</div>}

          {/* Login Form */}
          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                name="email"
                className="form-input"
                placeholder="Enter your email"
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
                  autoComplete="current-password"
                  style={{ paddingRight: '2.5rem' }}
                />
                {/* Show/hide password toggle */}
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

            {/* Forgot password — placeholder for now */}
            <div className="forgot-link">
              <span style={{ fontSize: '0.8rem', color: 'var(--primary)', cursor: 'pointer' }}>
                Forgot Password?
              </span>
            </div>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading ? 'Signing in...' : 'Login'}
            </button>
          </form>

          <div className="auth-divider">or</div>

          {/* Google sign-in — placeholder (no real Google auth in this version) */}
          <button className="google-btn" onClick={() => alert('Google Sign-In coming soon!')}>
            {/* ADD YOUR GOOGLE ICON HERE */}
            <span className="google-icon">G</span>
            Continue with Google
          </button>

          {/* Link to register */}
          <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              Sign up free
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

export default Login;
