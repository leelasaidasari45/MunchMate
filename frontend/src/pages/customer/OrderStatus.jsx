import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Check, RefreshCw, AlertTriangle, ArrowLeft, XCircle } from 'lucide-react';
import { getOrderById, cancelOrder } from '../../services/api';
import Loader from '../../components/Loader';
import '../../styles/OrderStatus.css';

const STEPS = [
  { key: 'Confirmed', label: 'Order Confirmed', icon: '📝', sub: 'Advance Paid' },
  { key: 'Scheduled', label: 'Slot Scheduled', icon: '🗓️', sub: 'Table Reserved' },
  { key: 'Preparing', label: 'Kitchen Cooking', icon: '🍳', sub: 'Fresh Prep' },
  { key: 'Ready', label: 'Food Ready', icon: '🍽️', sub: 'At Your Table' },
  { key: 'Completed', label: 'Dined In', icon: '🎉', sub: 'Thank You!' },
];

const OrderStatus = () => {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchOrder = async (isManualRefresh = false) => {
    try {
      if (isManualRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError('');
      const { data } = await getOrderById(id);
      const fetchedOrder = data.order || data;
      setOrder(fetchedOrder);
      setLastUpdated(new Date());
      if (isManualRefresh) {
        setStatusMessage(`Status updated to "${fetchedOrder.orderStatus}".`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load order status.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrder(false);
  }, [id]);

  const handleCancel = async () => {
    const reason = window.prompt('Please provide a reason for cancelling your order:');
    if (!reason) return;

    try {
      setCancelling(true);
      await cancelOrder(id, { cancellationReason: reason });
      setOrder((prev) => (prev ? { ...prev, orderStatus: 'Cancelled' } : prev));
      setStatusMessage('Your order has been cancelled.');
    } catch (err) {
      alert(err.response?.data?.message || 'Could not cancel order.');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <Loader />;
  if (error || !order) {
    return (
      <div className="order-status-page">
        <div className="alert alert-error">{error || 'Order not found.'}</div>
        <Link to="/profile" className="btn-primary" style={{ display: 'inline-block', marginTop: '1rem' }}>
          Back to My Orders
        </Link>
      </div>
    );
  }

  const currentStatus = order.orderStatus;
  const isCancelled = currentStatus === 'Cancelled';
  const isNoShow = currentStatus === 'No-show';
  const canCancel = currentStatus === 'Confirmed' || currentStatus === 'Scheduled';

  // Calculate current step index
  const activeStepIdx = STEPS.findIndex((s) => s.key === currentStatus);
  const progressPercent = activeStepIdx >= 0 ? (activeStepIdx / (STEPS.length - 1)) * 100 : 0;

  return (
    <div className="order-status-page">
      {/* ─── Header Info ────────────────────────────────────────────────────── */}
      <div className="status-header-banner">
        <div>
          <span className="order-id-tag">Order #{order._id.slice(-6).toUpperCase()}</span>
          <h1 className="status-rest-name">{order.restaurant?.restaurantName}</h1>
          <p className="status-time-tag">
            Dining Date: <strong>{new Date(order.bookingDate).toLocaleDateString()}</strong> at{' '}
            <strong>{order.arrivalTime}</strong>
          </p>
        </div>

        <div className="refresh-status-wrap">
          <button
            type="button"
            className={`refresh-status-btn ${refreshing ? 'is-refreshing' : ''}`}
            onClick={() => fetchOrder(true)}
            disabled={refreshing}
          >
            <RefreshCw size={15} className={refreshing ? 'spin-icon' : ''} />
            <span>{refreshing ? 'Refreshing...' : 'Refresh Status'}</span>
          </button>
          {lastUpdated && (
            <span className="last-updated-text">
              Updated {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
          )}
        </div>
      </div>

      {/* ─── Timeline Stepper / Alert ────────────────────────────────────────── */}
      {isCancelled ? (
        <div className="status-tracker-card" style={{ borderColor: 'var(--danger)' }}>
          <div style={{ textAlign: 'center', padding: '1rem 0' }}>
            <XCircle size={48} color="var(--danger)" style={{ marginBottom: '0.75rem' }} />
            <h2 style={{ color: 'var(--danger)', fontSize: '1.5rem', marginBottom: '0.5rem' }}>
              Order Cancelled
            </h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              This reservation was cancelled. If you paid an advance, contact the restaurant or support for refund details.
            </p>
          </div>
        </div>
      ) : isNoShow ? (
        <div className="status-tracker-card" style={{ borderColor: 'var(--warning)' }}>
          <div style={{ textAlign: 'center', padding: '1rem 0' }}>
            <AlertTriangle size={48} color="var(--warning)" style={{ marginBottom: '0.75rem' }} />
            <h2 style={{ color: 'var(--warning)', fontSize: '1.5rem', marginBottom: '0.5rem' }}>
              Marked as No-Show
            </h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              The restaurant marked this booking as no-show due to non-arrival.
            </p>
          </div>
        </div>
      ) : (
        <div className="status-tracker-card">
          <div className="timeline-stepper">
            <div
              className="timeline-progress-bar"
              style={{ width: `calc(${progressPercent}% * 0.88)` }}
            ></div>

            {STEPS.map((step, idx) => {
              const isCompleted = activeStepIdx > idx;
              const isActive = activeStepIdx === idx;

              return (
                <div
                  key={step.key}
                  className={`step-node ${isCompleted ? 'completed' : ''} ${
                    isActive ? 'active' : ''
                  }`}
                >
                  <div className="step-circle">
                    {isCompleted ? <Check size={20} /> : step.icon}
                  </div>
                  <div className="step-label">{step.label}</div>
                  <div className="step-subtext">{step.sub}</div>
                </div>
              );
            })}
          </div>

          <div className="status-msg-banner">
            {statusMessage ||
              (currentStatus === 'Preparing'
                ? '🍳 The chef is preparing your food hot & fresh right now!'
                : currentStatus === 'Ready'
                ? '🍽️ Your food is ready! Please proceed to Table #' + (order.table?.tableNumber || '')
                : currentStatus === 'Completed'
                ? '✨ Thank you for dining with MunchMate!'
                : 'Your table and kitchen schedule are confirmed.')}
          </div>
        </div>
      )}

      {/* ─── Order & Reservation Details ─────────────────────────────────────── */}
      <div className="order-details-grid">
        {/* Table & Schedule info */}
        <div className="details-block-card">
          <h3 className="block-title">Reservation Details</h3>

          <div className="info-pair">
            <span>Table Reserved:</span>
            <span>Table #{order.table?.tableNumber || 'Assigned'}</span>
          </div>

          <div className="info-pair">
            <span>Party Size:</span>
            <span>{order.guestCount} Guests</span>
          </div>

          <div className="info-pair">
            <span>Arrival Time:</span>
            <span>{order.arrivalTime}</span>
          </div>

          <div className="info-pair">
            <span>Est. Prep Start:</span>
            <span>{order.preparationStartTime || 'Scheduled'}</span>
          </div>

          <div className="info-pair">
            <span>Advance Status:</span>
            <span style={{ color: 'var(--success)' }}>
              {order.advancePaymentStatus === 'Paid' ? '✓ Paid (50%)' : order.advancePaymentStatus}
            </span>
          </div>

          {order.specialRequests && (
            <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-light)' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Special Requests:</span>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', marginTop: '0.2rem' }}>
                "{order.specialRequests}"
              </p>
            </div>
          )}
        </div>

        {/* Ordered Items summary */}
        <div className="details-block-card">
          <h3 className="block-title">Ordered Items</h3>

          <div style={{ marginBottom: '1rem' }}>
            {order.items?.map((item, idx) => (
              <div key={idx} className="info-pair">
                <span>
                  {item.quantity}x {item.foodName}
                </span>
                <span>₹{item.price * item.quantity}</span>
              </div>
            ))}
          </div>

          <div className="info-pair" style={{ borderTop: '1px solid var(--border-light)', paddingTop: '0.75rem' }}>
            <span>Total Value:</span>
            <span>₹{order.totalAmount}</span>
          </div>

          <div className="info-pair">
            <span>Advance Paid (50%):</span>
            <span style={{ color: 'var(--primary)' }}>₹{order.advanceAmount}</span>
          </div>

          <div className="info-pair">
            <span>Balance to Pay at Table:</span>
            <span>₹{order.remainingAmount}</span>
          </div>
        </div>
      </div>

      {/* Cancellation option */}
      {canCancel && (
        <div className="cancel-action-bar">
          <button
            type="button"
            className="cancel-order-btn"
            disabled={cancelling}
            onClick={handleCancel}
          >
            {cancelling ? 'Cancelling Order...' : 'Cancel Reservation'}
          </button>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
            Cancellation is available before the kitchen begins cooking.
          </p>
        </div>
      )}

      <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
        <Link
          to="/home"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            color: 'var(--primary)',
            fontWeight: 600,
          }}
        >
          <ArrowLeft size={16} /> Return to Home
        </Link>
      </div>
    </div>
  );
};

export default OrderStatus;
