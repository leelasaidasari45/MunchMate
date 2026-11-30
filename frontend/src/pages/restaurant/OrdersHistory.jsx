import { useState, useEffect } from 'react';
import { Eye, Search, X, Calendar, Download } from 'lucide-react';
import { useRestaurant } from '../../components/restaurant/DashboardLayout';
import { getRestaurantOrders } from '../../services/api';
import Loader from '../../components/Loader';

const STATUS_FILTERS = ['All', 'Completed', 'Cancelled', 'No-show'];

const OrdersHistory = () => {
  const { restaurant } = useRestaurant();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  // Selected Order for Modal View
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    const fetchHistory = async () => {
      if (!restaurant?._id) return;
      try {
        setLoading(true);
        const { data } = await getRestaurantOrders(restaurant._id);
        setOrders(data.orders || (Array.isArray(data) ? data : []));
      } catch (err) {
        console.error('Failed to load order history:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [restaurant?._id]);

  const filteredOrders = orders.filter((o) => {
    const matchesStatus =
      statusFilter === 'All'
        ? ['Completed', 'Cancelled', 'No-show'].includes(o.orderStatus)
        : o.orderStatus === statusFilter;

    const matchesSearch =
      !searchTerm.trim() ||
      o._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (o.customer?.name && o.customer.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (o.customer?.mobile && o.customer.mobile.includes(searchTerm));

    return matchesStatus && matchesSearch;
  });

  if (loading && orders.length === 0) return <Loader />;

  return (
    <div className="orders-history-page">
      <div className="dash-panel">
        <div className="dash-panel-header">
          <div>
            <h3 className="dash-panel-title">Completed & Archived Orders</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              Historical records of past dine-in orders, payments, and cancellations.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <div className="search-input-wrap" style={{ minWidth: '220px' }}>
              <Search size={16} className="search-icon" />
              <input
                type="text"
                className="form-input"
                placeholder="Search by customer name, mobile or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ paddingLeft: '2.5rem' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.4rem' }}>
              {STATUS_FILTERS.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`cuisine-pill ${statusFilter === s ? 'active' : ''}`}
                  onClick={() => setStatusFilter(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="dash-panel">
        {filteredOrders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3.5rem 1rem', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '0.5rem' }}>📜</span>
            <h4 style={{ color: 'var(--text-primary)' }}>No Archived Orders Found</h4>
            <p style={{ fontSize: '0.85rem' }}>
              Orders that have been completed, cancelled, or marked as no-show appear here.
            </p>
          </div>
        ) : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Dining Date</th>
                  <th>Arrival Time</th>
                  <th>Table</th>
                  <th>Total Bill</th>
                  <th>Advance Paid</th>
                  <th>Status</th>
                  <th>View</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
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
                    <td>{new Date(order.bookingDate).toLocaleDateString()}</td>
                    <td>
                      <strong>{order.arrivalTime}</strong>
                    </td>
                    <td>Table #{order.table?.tableNumber || 'Assigned'}</td>
                    <td>
                      <strong>₹{order.totalAmount}</strong>
                    </td>
                    <td style={{ color: 'var(--success)', fontWeight: 700 }}>
                      ₹{order.advanceAmount}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          order.orderStatus === 'Completed'
                            ? 'badge-completed'
                            : order.orderStatus === 'Cancelled'
                            ? 'badge-cancelled'
                            : 'badge-no-show'
                        }`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="table-action-btn btn-table-edit"
                        onClick={() => setSelectedOrder(order)}
                        title="View Full Order Summary"
                      >
                        <Eye size={13} /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ─── Order Details Modal ───────────────────────────────────────────── */}
      {selectedOrder && (
        <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
          <div className="modal-content-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                Order #{selectedOrder._id.slice(-6).toUpperCase()}
              </h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setSelectedOrder(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Status:</span>
                <span
                  className={`badge ${
                    selectedOrder.orderStatus === 'Completed'
                      ? 'badge-completed'
                      : selectedOrder.orderStatus === 'Cancelled'
                      ? 'badge-cancelled'
                      : 'badge-no-show'
                  }`}
                >
                  {selectedOrder.orderStatus}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Customer:</span>
                <strong>{selectedOrder.customer?.name} ({selectedOrder.customer?.mobile})</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Dining Schedule:</span>
                <span>
                  {new Date(selectedOrder.bookingDate).toLocaleDateString()} at {selectedOrder.arrivalTime}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Reserved Table:</span>
                <span>Table #{selectedOrder.table?.tableNumber} ({selectedOrder.guestCount} guests)</span>
              </div>

              {/* Items Breakdown */}
              <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '0.75rem' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 800, marginBottom: '0.5rem' }}>
                  Ordered Items
                </h4>
                {selectedOrder.items?.map((it, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.3rem 0' }}>
                    <span>
                      {it.quantity}x {it.foodName}
                    </span>
                    <span>₹{it.price * it.quantity}</span>
                  </div>
                ))}
              </div>

              {/* Payment Summary */}
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                  <span>Total Value:</span>
                  <strong>₹{selectedOrder.totalAmount}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem', color: 'var(--success)' }}>
                  <span>50% Advance Paid Online:</span>
                  <strong>₹{selectedOrder.advanceAmount}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Table Balance Paid:</span>
                  <strong>₹{selectedOrder.remainingAmount}</strong>
                </div>
              </div>

              {selectedOrder.cancellationReason && (
                <div style={{ background: '#FEF2F2', padding: '0.75rem', borderRadius: 'var(--radius-sm)', color: '#DC2626' }}>
                  <strong>Cancellation Reason:</strong> {selectedOrder.cancellationReason}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrdersHistory;
