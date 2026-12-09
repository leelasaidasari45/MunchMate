import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  ShoppingBag,
  Settings,
  Lock,
  ArrowRight,
  Mail,
  Phone,
  Calendar,
  Clock,
  Users,
  Utensils,
  Sparkles,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getMyOrders, updateProfile, changePassword } from '../../services/api';
import Loader from '../../components/Loader';
import '../../styles/Profile.css';

const Profile = () => {
  const { user, updateUserData } = useAuth();

  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'settings'

  // Orders state (preserved)
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [ordersError, setOrdersError] = useState('');

  // Profile edit form state (preserved)
  const [name, setName] = useState(user?.name || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState({ text: '', type: '' });

  // Change password form state (preserved)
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
      case 'Confirmed':
        return 'status-confirmed';
      case 'Scheduled':
        return 'status-scheduled';
      case 'Preparing':
        return 'status-preparing';
      case 'Ready':
        return 'status-ready';
      case 'Completed':
        return 'status-completed';
      case 'Cancelled':
        return 'status-cancelled';
      case 'No-show':
        return 'status-no-show';
      default:
        return '';
    }
  };

  // Real summary stats derived from fetched orders
  const activeOrdersCount = orders.filter(
    (o) => !['Completed', 'Cancelled', 'No-show'].includes(o.orderStatus)
  ).length;

  const totalSpent = orders
    .filter((o) => o.orderStatus !== 'Cancelled')
    .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  return (
    <div className="profile-redesign-page">
      <div className="profile-page-container">
        {/* ──────────────────────────────────────────────────────────────────── */}
        {/* PROFILE HERO BANNER                                                  */}
        {/* ──────────────────────────────────────────────────────────────────── */}
        <section className="profile-hero-banner">
          <div className="profile-hero-left">
            <div className="profile-avatar-ring">
              <span>{user?.name ? user.name.charAt(0).toUpperCase() : 'U'}</span>
            </div>

            <div className="profile-hero-info">
              <span className="profile-member-pill">
                <Sparkles size={13} />
                <span>MunchMate Member</span>
              </span>
              <h1 className="profile-hero-name">{user?.name || 'Guest User'}</h1>
              <div className="profile-contact-pills">
                <span className="contact-chip">
                  <Mail size={14} />
                  <span>{user?.email}</span>
                </span>
                <span className="contact-chip">
                  <Phone size={14} />
                  <span>{user?.mobile || 'No mobile added'}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="profile-stats-row">
            <div className="profile-stat-card">
              <span className="stat-val">{orders.length}</span>
              <span className="stat-lbl">Total Orders</span>
            </div>
            <div className="profile-stat-card">
              <span className="stat-val">{activeOrdersCount}</span>
              <span className="stat-lbl">Active</span>
            </div>
            <div className="profile-stat-card">
              <span className="stat-val">₹{totalSpent}</span>
              <span className="stat-lbl">Total Spent</span>
            </div>
          </div>
        </section>

        {/* ──────────────────────────────────────────────────────────────────── */}
        {/* TABS NAVIGATION                                                      */}
        {/* ──────────────────────────────────────────────────────────────────── */}
        <div className="profile-tabs-row" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'orders'}
            className={`profile-pill-tab ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            <ShoppingBag size={17} />
            <span>My Orders</span>
            <span className="tab-count-badge">{orders.length}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'settings'}
            className={`profile-pill-tab ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <Settings size={17} />
            <span>Account Settings</span>
          </button>
        </div>

        {/* ──────────────────────────────────────────────────────────────────── */}
        {/* TAB 1: ORDERS HISTORY                                                */}
        {/* ──────────────────────────────────────────────────────────────────── */}
        {activeTab === 'orders' && (
          <section className="profile-orders-section">
            {ordersError && (
              <div className="profile-alert error">
                <AlertCircle size={17} />
                <span>{ordersError}</span>
              </div>
            )}

            {loadingOrders ? (
              <div className="profile-loader-wrap">
                <Loader />
              </div>
            ) : orders.length === 0 ? (
              <div className="profile-empty-card">
                <div className="empty-icon-circle">🍽️</div>
                <h3>No Orders Yet</h3>
                <p>
                  You haven&apos;t placed any table pre-orders yet. Explore top restaurants and skip
                  the queue!
                </p>
                <Link to="/home" className="btn-explore-orange">
                  <span>Browse Restaurants</span>
                  <ArrowRight size={17} />
                </Link>
              </div>
            ) : (
              <div className="orders-cards-list">
                {orders.map((o) => {
                  const restImg = o.restaurant?.coverImage || o.restaurant?.logo;
                  return (
                    <div key={o._id} className="order-item-card">
                      {/* Left: Thumbnail + Order Details */}
                      <div className="order-card-left">
                        <div className="order-rest-thumb">
                          {restImg ? (
                            <img src={restImg} alt={o.restaurant?.restaurantName || 'Restaurant'} />
                          ) : (
                            <Utensils size={24} color="#E8440A" />
                          )}
                        </div>

                        <div className="order-info-col">
                          <div className="order-title-status">
                            <h3 className="order-rest-title">
                              {o.restaurant?.restaurantName || 'Restaurant'}
                            </h3>
                            <span className={`order-status-pill ${getStatusBadgeClass(o.orderStatus)}`}>
                              {o.orderStatus}
                            </span>
                          </div>

                          <div className="order-meta-chips">
                            <span className="order-meta-item">
                              <Calendar size={14} color="#E8440A" />
                              <span>{new Date(o.bookingDate).toLocaleDateString()}</span>
                            </span>
                            <span className="order-meta-item">
                              <Clock size={14} color="#E8440A" />
                              <span>{o.arrivalTime}</span>
                            </span>
                            <span className="order-meta-item">
                              <Users size={14} color="#E8440A" />
                              <span>
                                Table #{o.table?.tableNumber || 'Assigned'} ({o.guestCount} guests)
                              </span>
                            </span>
                          </div>

                          <div className="order-dishes-box">
                            {o.items?.map((it) => `${it.quantity}× ${it.foodName}`).join(' • ')}
                          </div>
                        </div>
                      </div>

                      {/* Right: Total & Track Button */}
                      <div className="order-card-right">
                        <div className="order-price-block">
                          <span className="price-lbl">Total Amount</span>
                          <span className="price-val">₹{o.totalAmount}</span>
                        </div>

                        <Link to={`/order/${o._id}`} className="btn-track-order">
                          <span>Track Order</span>
                          <ArrowRight size={15} />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ──────────────────────────────────────────────────────────────────── */}
        {/* TAB 2: ACCOUNT SETTINGS                                              */}
        {/* ──────────────────────────────────────────────────────────────────── */}
        {activeTab === 'settings' && (
          <section className="profile-settings-grid">
            {/* Personal Info Card */}
            <div className="settings-panel-card">
              <div className="settings-panel-header">
                <div className="settings-icon-box">
                  <User size={20} color="#E8440A" />
                </div>
                <div>
                  <h3>Personal Information</h3>
                  <p>Update your name and contact details</p>
                </div>
              </div>

              {profileMsg.text && (
                <div className={`profile-alert ${profileMsg.type}`}>
                  {profileMsg.type === 'success' ? (
                    <CheckCircle2 size={17} />
                  ) : (
                    <AlertCircle size={17} />
                  )}
                  <span>{profileMsg.text}</span>
                </div>
              )}

              <form onSubmit={handleUpdateProfile} className="settings-form">
                <div className="settings-field-group">
                  <label htmlFor="profileName" className="settings-label">
                    Full Name
                  </label>
                  <input
                    id="profileName"
                    type="text"
                    className="settings-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="settings-field-group">
                  <label htmlFor="profileEmail" className="settings-label">
                    Email Address
                  </label>
                  <input
                    id="profileEmail"
                    type="email"
                    className="settings-input disabled"
                    value={user?.email || ''}
                    disabled
                  />
                  <span className="settings-hint">Email address cannot be changed.</span>
                </div>

                <div className="settings-field-group">
                  <label htmlFor="profileMobile" className="settings-label">
                    Mobile Number
                  </label>
                  <input
                    id="profileMobile"
                    type="tel"
                    className="settings-input"
                    maxLength={10}
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" className="btn-save-profile" disabled={profileSaving}>
                  {profileSaving ? 'Saving Changes...' : 'Save Changes'}
                </button>
              </form>
            </div>

            {/* Change Password Card */}
            <div className="settings-panel-card">
              <div className="settings-panel-header">
                <div className="settings-icon-box">
                  <Lock size={20} color="#E8440A" />
                </div>
                <div>
                  <h3>Change Password</h3>
                  <p>Keep your MunchMate account secure</p>
                </div>
              </div>

              {pwMsg.text && (
                <div className={`profile-alert ${pwMsg.type}`}>
                  {pwMsg.type === 'success' ? (
                    <CheckCircle2 size={17} />
                  ) : (
                    <AlertCircle size={17} />
                  )}
                  <span>{pwMsg.text}</span>
                </div>
              )}

              <form onSubmit={handleChangePassword} className="settings-form">
                <div className="settings-field-group">
                  <label htmlFor="currentPassword" className="settings-label">
                    Current Password
                  </label>
                  <input
                    id="currentPassword"
                    type="password"
                    className="settings-input"
                    placeholder="Enter current password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                  />
                </div>

                <div className="settings-field-group">
                  <label htmlFor="newPassword" className="settings-label">
                    New Password
                  </label>
                  <input
                    id="newPassword"
                    type="password"
                    className="settings-input"
                    placeholder="Minimum 6 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </div>

                <div className="settings-field-group">
                  <label htmlFor="confirmNewPassword" className="settings-label">
                    Confirm New Password
                  </label>
                  <input
                    id="confirmNewPassword"
                    type="password"
                    className="settings-input"
                    placeholder="Confirm new password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" className="btn-update-password" disabled={pwSaving}>
                  {pwSaving ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default Profile;
