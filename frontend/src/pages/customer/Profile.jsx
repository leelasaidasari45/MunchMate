import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { User, ShoppingBag, Settings, Lock, CheckCircle2, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getMyOrders, updateProfile, changePassword } from '../../services/api';
import Loader from '../../components/Loader';
import '../../styles/Profile.css';

const Profile = () => {
  const { user, updateUserData } = useAuth();

  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'settings'

  // Orders state
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [ordersError, setOrdersError] = useState('');

  // Profile edit form state
  const [name, setName] = useState(user?.name || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState({ text: '', type: '' });

  // Change password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState({ text: '', type: '' });

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoadingOrders(true);
        setOrdersError('');
        const { data } = await getMyOrders();
        setOrders(data.orders || data || []);
      } catch (err) {
        setOrdersError(err.response?.data?.message || 'Failed to fetch your orders.');
      } finally {
        setLoadingOrders(false);
      }
    };

    fetchOrders();
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      setProfileSaving(true);
      setProfileMsg({ text: '', type: '' });

      const { data } = await updateProfile({ name, mobile });
      updateUserData({ name: data.name, mobile: data.mobile });
      setProfileMsg({ text: 'Profile updated successfully!', type: 'success' });
    } catch (err) {
      setProfileMsg({
        text: err.response?.data?.message || 'Failed to update profile.',
        type: 'error',
      });
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmNewPassword) {
      return setPwMsg({ text: 'New passwords do not match.', type: 'error' });
    }
    if (newPassword.length < 6) {
      return setPwMsg({ text: 'Password must be at least 6 characters.', type: 'error' });
    }

    try {
      setPwSaving(true);
      setPwMsg({ text: '', type: '' });

      await changePassword({ currentPassword, newPassword, confirmNewPassword });
      setPwMsg({ text: 'Password changed successfully!', type: 'success' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err) {
      setPwMsg({
        text: err.response?.data?.message || 'Failed to change password.',
        type: 'error',
      });
    } finally {
      setPwSaving(false);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Confirmed': return 'badge-confirmed';
      case 'Scheduled': return 'badge-scheduled';
      case 'Preparing': return 'badge-preparing';
      case 'Ready': return 'badge-ready';
      case 'Completed': return 'badge-completed';
      case 'Cancelled': return 'badge-cancelled';
      case 'No-show': return 'badge-no-show';
      default: return '';
    }
  };

  return (
    <div className="profile-page">
      {/* ─── Profile Header ─────────────────────────────────────────────────── */}
      <div className="profile-header-card">
        <div className="profile-avatar-circle">
          {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
        </div>
        <div>
          <h1 className="profile-user-name">{user?.name}</h1>
          <p className="profile-user-email">
            {user?.email} • {user?.mobile || 'No mobile added'}
          </p>
        </div>
      </div>

      {/* ─── Tabs Navigation ─────────────────────────────────────────────────── */}
      <div className="profile-tabs-bar">
        <button
          type="button"
          className={`profile-tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          <ShoppingBag size={18} /> My Orders ({orders.length})
        </button>

        <button
          type="button"
          className={`profile-tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveTab('settings')}
        >
          <Settings size={18} /> Account Settings
        </button>
      </div>

      {/* ─── Tab 1: Orders History ──────────────────────────────────────────── */}
      {activeTab === 'orders' && (
        <div>
          {ordersError && <div className="alert alert-error">{ordersError}</div>}

          {loadingOrders ? (
            <Loader />
          ) : orders.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state-icon">🍽️</span>
              <h3>No Orders Yet</h3>
              <p>You haven't placed any table pre-orders yet. Browse restaurants and skip the line!</p>
              <Link to="/home" className="btn-primary">
                Browse Restaurants
              </Link>
            </div>
          ) : (
            <div className="orders-history-list">
              {orders.map((o) => (
                <div key={o._id} className="order-history-card">
                  <div className="order-card-main">
                    <h3>{o.restaurant?.restaurantName || 'Restaurant'}</h3>
                    <p className="order-card-meta">
                      🗓️ {new Date(o.bookingDate).toLocaleDateString()} at {o.arrivalTime} • 🪑 Table #
                      {o.table?.tableNumber || 'Assigned'} ({o.guestCount} guests)
                    </p>

                    <div className="order-items-snippet">
                      {o.items?.map((it) => `${it.quantity}x ${it.foodName}`).join(', ')}
                    </div>
                  </div>

                  <div className="order-card-side">
                    <span className={`badge ${getStatusBadgeClass(o.orderStatus)}`}>
                      {o.orderStatus}
                    </span>

                    <div className="order-total-display">₹{o.totalAmount}</div>

                    <Link to={`/order/${o._id}`} className="btn-primary" style={{ padding: '0.45rem 1rem', fontSize: '0.85rem' }}>
                      Track Order <ArrowRight size={14} style={{ display: 'inline', marginLeft: '4px' }} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ─── Tab 2: Account Settings ────────────────────────────────────────── */}
      {activeTab === 'settings' && (
        <div className="settings-grid">
          {/* Edit Profile */}
          <div className="settings-card">
            <h3>Personal Information</h3>

            {profileMsg.text && (
              <div className={`alert ${profileMsg.type === 'success' ? 'alert-success' : 'alert-error'}`}>
                {profileMsg.text}
              </div>
            )}

            <form onSubmit={handleUpdateProfile}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  value={user?.email || ''}
                  disabled
                  style={{ background: 'var(--bg)', color: 'var(--text-muted)' }}
                />
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Email address cannot be changed.
                </span>
              </div>

              <div className="form-group">
                <label className="form-label">Mobile Number</label>
                <input
                  type="tel"
                  className="form-input"
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn-primary" disabled={profileSaving}>
                {profileSaving ? 'Saving Changes...' : 'Save Changes'}
              </button>
            </form>
          </div>

          {/* Change Password */}
          <div className="settings-card">
            <h3>Change Password</h3>

            {pwMsg.text && (
              <div className={`alert ${pwMsg.type === 'success' ? 'alert-success' : 'alert-error'}`}>
                {pwMsg.text}
              </div>
            )}

            <form onSubmit={handleChangePassword}>
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="Enter current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">New Password</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="Minimum 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Confirm New Password</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="Confirm new password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn-outline" disabled={pwSaving}>
                {pwSaving ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
