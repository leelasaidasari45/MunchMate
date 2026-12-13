import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  IndianRupee,
  Clock,
  TrendingUp,
  Flame,
  CheckCircle2,
  Users,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import { useRestaurant } from '../../components/restaurant/DashboardLayout';
import { getAnalytics, getRestaurantOrders, updateOrderStatus, markNoShow } from '../../services/api';
import Loader from '../../components/Loader';

const Dashboard = () => {
  const { restaurant } = useRestaurant();

  const [analytics, setAnalytics] = useState(null);
  const [activeOrders, setActiveOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchDashboardData = async () => {
    if (!restaurant?._id) return;

    try {
      setLoading(true);
      const [analyticsRes, ordersRes] = await Promise.all([
        getAnalytics(restaurant._id),
        getRestaurantOrders(restaurant._id),
      ]);

      setAnalytics(analyticsRes.data);

      // Filter only active orders for the live command center
      const allOrders = ordersRes.data.orders || (Array.isArray(ordersRes.data) ? ordersRes.data : []);
      const live = allOrders.filter((o) =>
        ['Confirmed', 'Scheduled', 'Preparing', 'Ready'].includes(o.orderStatus)
      );
      setActiveOrders(live);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [restaurant?._id]);

  const handleAdvanceStatus = async (orderId, nextStatus) => {
    try {
      setActionLoading(orderId);
      await updateOrderStatus(orderId, { status: nextStatus });
      await fetchDashboardData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update order status');
    } finally {
      setActionLoading(null);
    }
  };

  const handleMarkNoShow = async (orderId) => {
    if (!window.confirm('Mark this booking as No-Show?')) return;
    try {
      setActionLoading(orderId);
      await markNoShow(orderId);
      await fetchDashboardData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to mark as no-show');
    } finally {
      setActionLoading(null);
    }
  };

  if (loading && !analytics) return <Loader />;

  const summary = analytics?.summary || {
    todayOrderCount: 0,
    todayRevenue: 0,
    totalOrdersWeek: 0,
    totalRevenueWeek: 0,
    avgPrepTime: restaurant?.preparationTime || 30,
  };

  return (
    <div className="dashboard-page">
      {/* ─── Metric KPI Cards ──────────────────────────────────────────────── */}
      <div className="kpi-metrics-grid">
        <div className="kpi-card orange">
          <div className="kpi-icon-wrap">
            <ShoppingBag size={24} />
          </div>
          <div className="kpi-info">
            <h4>Today's Orders</h4>
            <div className="kpi-val">{summary.todayOrderCount}</div>
            <div className="kpi-sub">Pre-ordered tables today</div>
          </div>
        </div>

        <div className="kpi-card green">
          <div className="kpi-icon-wrap">
            <IndianRupee size={24} />
          </div>
          <div className="kpi-info">
            <h4>Today's Advance</h4>
            <div className="kpi-val">₹{summary.todayRevenue}</div>
            <div className="kpi-sub">50% Advance collected</div>
          </div>
        </div>

        <div className="kpi-card blue">
          <div className="kpi-icon-wrap">
            <TrendingUp size={24} />
          </div>
          <div className="kpi-info">
            <h4>Weekly Revenue</h4>
            <div className="kpi-val">₹{summary.totalRevenueWeek}</div>
            <div className="kpi-sub">{summary.totalOrdersWeek} orders in last 7 days</div>
          </div>
        </div>

        <div className="kpi-card purple">
          <div className="kpi-icon-wrap">
            <Clock size={24} />
          </div>
          <div className="kpi-info">
            <h4>Avg Kitchen Prep</h4>
            <div className="kpi-val">{summary.avgPrepTime} min</div>
            <div className="kpi-sub">Prep speed per table</div>
          </div>
        </div>
      </div>

      {/* ─── Live Kitchen Queue Table ──────────────────────────────────────── */}
      <div className="dash-panel">
        <div className="dash-panel-header">
          <div>
            <h3 className="dash-panel-title">Live Kitchen & Table Queue</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.2rem' }}>
              Real-time orders requiring kitchen preparation or seating.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              type="button"
              className="btn-outline"
              onClick={fetchDashboardData}
              disabled={loading}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.42rem 0.9rem',
                fontSize: '0.84rem',
                borderRadius: '999px',
              }}
            >
              <RefreshCw size={14} className={loading ? 'spin-icon' : ''} />
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>
            <Link to="/dashboard/orders" className="view-live-site-link">
              View All Orders <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {activeOrders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '0.5rem' }}>🍳</span>
            <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.25rem' }}>All Caught Up!</h4>
            <p style={{ fontSize: '0.88rem' }}>No orders currently in preparation or waiting for arrival.</p>
          </div>
        ) : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Table</th>
                  <th>Arrival Time</th>
                  <th>Prep Starts</th>
                  <th>Dishes</th>
                  <th>Advance</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {activeOrders.map((order) => {
                  const isCurrentAction = actionLoading === order._id;

                  return (
                    <tr key={order._id}>
                      <td>
                        <strong>#{order._id.slice(-6).toUpperCase()}</strong>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{order.customer?.name || 'Customer'}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {order.customer?.mobile}
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-confirmed">
                          Table #{order.table?.tableNumber || 'Assigned'}
                        </span>
                      </td>
                      <td>
                        <strong>{order.arrivalTime}</strong>
                      </td>
                      <td style={{ color: '#D97706', fontWeight: 600 }}>
                        {order.preparationStartTime || order.arrivalTime}
                      </td>
                      <td>
                        <div style={{ fontSize: '0.82rem', maxWidth: '180px' }}>
                          {order.items?.map((it) => `${it.quantity}x ${it.foodName}`).join(', ')}
                        </div>
                      </td>
                      <td>
                        <span style={{ color: 'var(--success)', fontWeight: 700 }}>
                          ₹{order.advanceAmount}
                        </span>
                      </td>
                      <td>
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
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'nowrap' }}>
                          {order.orderStatus === 'Scheduled' && (
                            <button
                              type="button"
                              className="table-action-btn btn-status-advance"
                              disabled={isCurrentAction}
                              onClick={() => handleAdvanceStatus(order._id, 'Preparing')}
                            >
                              <Flame size={13} /> Start Prep
                            </button>
                          )}

                          {order.orderStatus === 'Preparing' && (
                            <button
                              type="button"
                              className="table-action-btn btn-status-advance"
                              style={{ background: 'var(--success)' }}
                              disabled={isCurrentAction}
                              onClick={() => handleAdvanceStatus(order._id, 'Ready')}
                            >
                              <CheckCircle2 size={13} /> Mark Ready
                            </button>
                          )}

                          {order.orderStatus === 'Ready' && (
                            <button
                              type="button"
                              className="table-action-btn btn-status-advance"
                              style={{ background: '#2563EB' }}
                              disabled={isCurrentAction}
                              onClick={() => handleAdvanceStatus(order._id, 'Completed')}
                            >
                              <CheckCircle2 size={13} /> Complete
                            </button>
                          )}

                          <button
                            type="button"
                            className="table-action-btn btn-table-delete"
                            disabled={isCurrentAction}
                            title="Mark as No-Show"
                            onClick={() => handleMarkNoShow(order._id)}
                          >
                            <AlertTriangle size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ─── Popular Dishes Preview ────────────────────────────────────────── */}
      {analytics?.popularItems && analytics.popularItems.length > 0 && (
        <div className="dash-panel">
          <h3 className="dash-panel-title" style={{ marginBottom: '1rem' }}>
            Top Selling Dishes (Last 7 Days)
          </h3>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            {analytics.popularItems.map((item, idx) => (
              <div
                key={idx}
                style={{
                  background: 'var(--bg)',
                  padding: '0.75rem 1.25rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                }}
              >
                <span style={{ fontSize: '1.25rem' }}>🥘</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{item.name}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {item.count} orders placed
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
