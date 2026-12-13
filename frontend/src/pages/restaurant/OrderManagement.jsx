import { useState, useEffect } from 'react';
import { Flame, CheckCircle2, AlertTriangle, Clock, Users, Phone, RefreshCw } from 'lucide-react';
import { useRestaurant } from '../../components/restaurant/DashboardLayout';
import { getRestaurantOrders, updateOrderStatus, markNoShow } from '../../services/api';
import Loader from '../../components/Loader';

const TABS = ['All Active', 'Scheduled', 'Preparing', 'Ready'];

const OrderManagement = () => {
  const { restaurant } = useRestaurant();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState('All Active');
  const [actionLoading, setActionLoading] = useState(null);

  const fetchOrders = async () => {
    if (!restaurant?._id) return;
    try {
      setLoading(true);
      const { data } = await getRestaurantOrders(restaurant._id);
      const all = data.orders || (Array.isArray(data) ? data : []);
      // Keep only active orders
      const active = all.filter((o) =>
        ['Confirmed', 'Scheduled', 'Preparing', 'Ready'].includes(o.orderStatus)
      );
      setOrders(active);
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [restaurant?._id]);

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      setActionLoading(orderId);
      await updateOrderStatus(orderId, { status: newStatus });
      await fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update order status.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleNoShow = async (orderId) => {
    if (!window.confirm('Mark this customer as No-Show?')) return;
    try {
      setActionLoading(orderId);
      await markNoShow(orderId);
      await fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to mark as no-show.');
    } finally {
      setActionLoading(null);
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (selectedTab === 'All Active') return true;
    return o.orderStatus === selectedTab;
  });

  if (loading && orders.length === 0) return <Loader />;

  return (
    <div className="order-management-page">
      <div className="dash-panel">
        <div className="dash-panel-header">
          <div>
            <h3 className="dash-panel-title">Live Kitchen & Table Orders</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              Real-time feed of confirmed reservations synced to kitchen prep timing.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            {TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                className={`cuisine-pill ${selectedTab === tab ? 'active' : ''}`}
                onClick={() => setSelectedTab(tab)}
              >
                {tab}
              </button>
            ))}
            <button
              type="button"
              className="btn-outline"
              onClick={fetchOrders}
              disabled={loading}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.45rem 0.9rem',
                fontSize: '0.84rem',
                borderRadius: '999px',
              }}
            >
              <RefreshCw size={14} className={loading ? 'spin-icon' : ''} />
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </div>
      </div>

      <div className="dash-panel">
        {filteredOrders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3.5rem 1rem', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '0.5rem' }}>🍳</span>
            <h4 style={{ color: 'var(--text-primary)' }}>No {selectedTab} Orders</h4>
            <p style={{ fontSize: '0.85rem' }}>
              When customers pre-order food and book tables, they will appear here in real time.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {filteredOrders.map((order) => {
              const isActionRunning = actionLoading === order._id;

              return (
                <div
                  key={order._id}
                  style={{
                    background: '#ffffff',
                    border: '1.5px solid var(--border)',
                    borderRadius: 'var(--radius-md)',
                    padding: '1.5rem',
                    boxShadow: 'var(--shadow-sm)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1rem',
                  }}
                >
                  {/* Top Bar of Order Card */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '0.75rem',
                      borderBottom: '1px solid var(--border-light)',
                      paddingBottom: '0.75rem',
                    }}
                  >
                    <div>
                      <span style={{ fontSize: '1.1rem', fontWeight: 800 }}>
                        Order #{order._id.slice(-6).toUpperCase()}
                      </span>
                      <span
                        style={{
                          marginLeft: '0.75rem',
                          fontSize: '0.85rem',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {new Date(order.bookingDate).toLocaleDateString()}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span className="badge badge-confirmed">
                        Table #{order.table?.tableNumber || 'Assigned'}
                      </span>
                      <span
                        className={`badge ${
                          order.orderStatus === 'Preparing'
                            ? 'badge-preparing'
                            : order.orderStatus === 'Ready'
                            ? 'badge-ready'
                            : 'badge-scheduled'
                        }`}
                      >
                        {order.orderStatus}
                      </span>
                    </div>
                  </div>

                  {/* Customer & Timing Grid */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                      gap: '1rem',
                      background: 'var(--bg)',
                      padding: '1rem',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                        Customer
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                        {order.customer?.name || 'Customer'}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        📞 {order.customer?.mobile || 'N/A'}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                        Arrival Time
                      </div>
                      <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--primary)' }}>
                        ⏰ {order.arrivalTime}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        👥 {order.guestCount} Guests
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                        Kitchen Prep Starts
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '1rem', color: '#D97706' }}>
                        🔥 {order.preparationStartTime || order.arrivalTime}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        ~{restaurant?.preparationTime || 30} mins prep
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                        Payment (50% Advance)
                      </div>
                      <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--success)' }}>
                        ₹{order.advanceAmount} Paid
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        Balance: ₹{order.remainingAmount} due at table
                      </div>
                    </div>
                  </div>

                  {/* Dishes breakdown */}
                  <div>
                    <h5 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                      Ordered Dishes:
                    </h5>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                      {order.items?.map((item, idx) => (
                        <div
                          key={idx}
                          style={{
                            background: '#ffffff',
                            border: '1px solid var(--border)',
                            borderRadius: 'var(--radius-sm)',
                            padding: '0.4rem 0.75rem',
                            fontSize: '0.85rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                          }}
                        >
                          <span className={`food-type-dot ${item.foodType === 'veg' ? 'veg' : 'non-veg'}`}></span>
                          <strong>{item.quantity}x</strong> {item.foodName}
                        </div>
                      ))}
                    </div>
                  </div>

                  {order.specialRequests && (
                    <div style={{ fontSize: '0.85rem', color: '#B45309', background: '#FEF3C7', padding: '0.6rem 0.85rem', borderRadius: 'var(--radius-sm)' }}>
                      <strong>Note:</strong> "{order.specialRequests}"
                    </div>
                  )}

                  {/* Actions Row */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'flex-end',
                      gap: '0.75rem',
                      borderTop: '1px solid var(--border-light)',
                      paddingTop: '0.75rem',
                    }}
                  >
                    {order.orderStatus === 'Scheduled' && (
                      <button
                        type="button"
                        className="btn-primary"
                        style={{ padding: '0.55rem 1.25rem', fontSize: '0.88rem' }}
                        disabled={isActionRunning}
                        onClick={() => handleUpdateStatus(order._id, 'Preparing')}
                      >
                        <Flame size={15} style={{ display: 'inline', marginRight: '4px' }} />
                        Start Kitchen Cooking
                      </button>
                    )}

                    {order.orderStatus === 'Preparing' && (
                      <button
                        type="button"
                        className="btn-primary"
                        style={{ background: 'var(--success)', padding: '0.55rem 1.25rem', fontSize: '0.88rem' }}
                        disabled={isActionRunning}
                        onClick={() => handleUpdateStatus(order._id, 'Ready')}
                      >
                        <CheckCircle2 size={15} style={{ display: 'inline', marginRight: '4px' }} />
                        Food is Ready for Table
                      </button>
                    )}

                    {order.orderStatus === 'Ready' && (
                      <button
                        type="button"
                        className="btn-primary"
                        style={{ background: '#2563EB', padding: '0.55rem 1.25rem', fontSize: '0.88rem' }}
                        disabled={isActionRunning}
                        onClick={() => handleUpdateStatus(order._id, 'Completed')}
                      >
                        <CheckCircle2 size={15} style={{ display: 'inline', marginRight: '4px' }} />
                        Complete Dine-In Order
                      </button>
                    )}

                    <button
                      type="button"
                      className="table-action-btn btn-table-delete"
                      style={{ padding: '0.55rem 1rem' }}
                      disabled={isActionRunning}
                      onClick={() => handleNoShow(order._id)}
                    >
                      <AlertTriangle size={15} /> Mark No-Show
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderManagement;
