import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, Users, Check, AlertCircle, Sparkles, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { getAvailableTables, createOrder } from '../../services/api';
import Loader from '../../components/Loader';
import '../../styles/Booking.css';

// Helper to format today's date in YYYY-MM-DD
const getTodayString = () => new Date().toISOString().split('T')[0];

const Booking = () => {
  const navigate = useNavigate();
  const { cartItems, cartRestaurant, cartTotal, cartCount } = useCart();

  // Booking form state
  const [bookingDate, setBookingDate] = useState(getTodayString());
  const [arrivalTime, setArrivalTime] = useState('19:30');
  const [guestCount, setGuestCount] = useState(2);
  const [specialRequests, setSpecialRequests] = useState('');

  // Table selection state
  const [availableTables, setAvailableTables] = useState([]);
  const [selectedTableId, setSelectedTableId] = useState('');
  const [loadingTables, setLoadingTables] = useState(false);
  const [tableError, setTableError] = useState('');

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState('');

  // Billing breakdown (matching backend order model: total = subtotal + 5% tax)
  const tax = Math.round(cartTotal * 0.05);
  const totalAmount = cartTotal + tax;
  const advanceAmount = Math.round(totalAmount * 0.5);

  // If cart is empty, redirect back to cart
  useEffect(() => {
    if (!cartItems || cartItems.length === 0 || !cartRestaurant) {
      navigate('/cart');
    }
  }, [cartItems, cartRestaurant, navigate]);

  // Fetch available tables whenever date, time, or guest count changes
  useEffect(() => {
    if (!cartRestaurant?._id || !bookingDate || !arrivalTime || !guestCount) return;

    const fetchTables = async () => {
      try {
        setLoadingTables(true);
        setTableError('');
        setSelectedTableId('');

        const { data } = await getAvailableTables(cartRestaurant._id, {
          bookingDate,
          arrivalTime,
          guestCount: Number(guestCount),
        });

        const tables = data.availableTables || [];
        setAvailableTables(tables);

        // Auto-select first available table if found
        if (tables.length > 0) {
          setSelectedTableId(tables[0]._id);
        }
      } catch (err) {
        setTableError(err.response?.data?.message || 'Failed to check table availability');
        setAvailableTables([]);
      } finally {
        setLoadingTables(false);
      }
    };

    fetchTables();
  }, [cartRestaurant?._id, bookingDate, arrivalTime, guestCount]);

  const handleSubmitOrder = async (e) => {
    e.preventDefault();

    if (!selectedTableId) {
      setOrderError('Please select an available table to proceed.');
      return;
    }

    try {
      setSubmitting(true);
      setOrderError('');

      // Map cart items into backend Order schema format:
      // items: [{ menuItem, menuItemId, foodName, price, quantity, foodType }]
      const formattedItems = cartItems.map((item) => ({
        menuItem: item._id,
        menuItemId: item._id,
        foodName: item.foodName,
        price: item.price,
        quantity: item.quantity,
        foodType: item.foodType,
      }));

      const payload = {
        restaurantId: cartRestaurant._id,
        items: formattedItems,
        bookingDate,
        arrivalTime,
        guestCount: Number(guestCount),
        tableId: selectedTableId,
        specialRequests: specialRequests.trim(),
      };

      const { data } = await createOrder(payload);
      const newOrderId = data.orderId || data.order?._id;

      // Navigate to payment page with the newly created orderId
      navigate(`/payment?orderId=${newOrderId}`);
    } catch (err) {
      setOrderError(err.response?.data?.message || 'Failed to place booking. Please check details.');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedTableObj = availableTables.find((t) => t._id === selectedTableId);

  return (
    <div className="booking-page">
      <div className="booking-header">
        <h1 className="booking-title">Book Table & Schedule Food</h1>
        <p className="booking-subtitle">
          Restaurant: <strong>{cartRestaurant?.restaurantName}</strong> • Operating Hours:{' '}
          {cartRestaurant?.openingTime} - {cartRestaurant?.closingTime}
        </p>
      </div>

      <div className="booking-layout">
        {/* ─── Left Form Card ──────────────────────────────────────────────── */}
        <div className="booking-form-card">
          <h2 className="booking-step-title">
            <Calendar size={20} color="var(--primary)" /> 1. Dining Schedule & Party Size
          </h2>

          <div className="booking-form-row">
            {/* Booking Date */}
            <div className="form-group">
              <label className="form-label">Booking Date</label>
              <input
                type="date"
                className="form-input"
                min={getTodayString()}
                value={bookingDate}
                onChange={(e) => setBookingDate(e.target.value)}
                required
              />
              <span className="field-tip">Select today or a future date</span>
            </div>

            {/* Arrival Time */}
            <div className="form-group">
              <label className="form-label">Arrival Time</label>
              <input
                type="time"
                className="form-input"
                value={arrivalTime}
                onChange={(e) => setArrivalTime(e.target.value)}
                required
              />
              <span className="field-tip">
                Within {cartRestaurant?.openingTime} - {cartRestaurant?.closingTime}
              </span>
            </div>

            {/* Guest Count */}
            <div className="form-group">
              <label className="form-label">Number of Guests</label>
              <input
                type="number"
                min={1}
                max={20}
                className="form-input"
                value={guestCount}
                onChange={(e) => setGuestCount(e.target.value)}
                required
              />
              <span className="field-tip">Minimum 1 guest</span>
            </div>
          </div>

          {/* ─── Table Selection ────────────────────────────────────────────── */}
          <div className="tables-selection-wrapper">
            <h2 className="booking-step-title">
              <Users size={20} color="var(--primary)" /> 2. Select an Available Table
            </h2>

            {tableError && <div className="alert alert-error">{tableError}</div>}

            {loadingTables ? (
              <p style={{ color: 'var(--text-secondary)', padding: '1rem 0' }}>
                Checking live table availability...
              </p>
            ) : availableTables.length === 0 ? (
              <div className="alert alert-warning" style={{ marginTop: '0.75rem' }}>
                <AlertCircle size={18} style={{ display: 'inline', marginRight: '6px' }} />
                No tables are available for {guestCount} guests at {arrivalTime} on {bookingDate}.
                Please adjust your arrival time or party size.
              </div>
            ) : (
              <div className="tables-grid">
                {availableTables.map((table) => {
                  const isSelected = table._id === selectedTableId;
                  return (
                    <div
                      key={table._id}
                      className={`table-select-card ${isSelected ? 'selected' : ''}`}
                      onClick={() => setSelectedTableId(table._id)}
                    >
                      {isSelected && (
                        <div className="table-selected-badge">
                          <Check size={12} />
                        </div>
                      )}
                      <div className="table-icon-wrap">🪑</div>
                      <div className="table-num">Table #{table.tableNumber}</div>
                      <div className="table-cap">Fits {table.capacity} guests</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Special Requests */}
          <div style={{ marginTop: '2rem' }}>
            <label className="form-label">Special Requests (Optional)</label>
            <textarea
              className="form-input"
              rows={3}
              placeholder="e.g. Window seat preferred, celebrating birthday, baby chair needed..."
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
            />
          </div>

          {/* Prep Timer Explainer */}
          <div className="prep-info-card">
            <Sparkles size={20} />
            <div>
              <div className="prep-info-title">Zero Wait Time Guarantee</div>
              <p className="prep-info-desc">
                The kitchen will automatically start preparing your dishes ~
                {cartRestaurant?.preparationTime || 30} minutes before your arrival ({arrivalTime}).
                Your table will be held exclusively for your party.
              </p>
            </div>
          </div>
        </div>

        {/* ─── Right Sidebar Order Review ───────────────────────────────────── */}
        <div className="booking-summary-card">
          <h3 className="summary-title">Booking Summary</h3>

          <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
            <strong>{cartCount} Items</strong> from {cartRestaurant?.restaurantName}
          </div>

          <div className="booking-items-mini-list">
            {cartItems.map((item) => (
              <div key={item._id} className="mini-item-row">
                <span>
                  {item.quantity}x {item.foodName}
                </span>
                <span>₹{item.price * item.quantity}</span>
              </div>
            ))}
          </div>

          <div className="summary-line">
            <span>Items Subtotal:</span>
            <span>₹{cartTotal}</span>
          </div>

          <div className="summary-line">
            <span>Taxes & GST (5%):</span>
            <span>₹{tax}</span>
          </div>

          <div className="summary-line total-line">
            <span>Total Amount:</span>
            <span>₹{totalAmount}</span>
          </div>

          {/* Selected table display */}
          <div style={{ padding: '0.75rem 0', borderTop: '1px solid var(--border-light)', fontSize: '0.9rem' }}>
            <div>
              🗓️ <strong>Date:</strong> {bookingDate} at {arrivalTime}
            </div>
            <div>
              👥 <strong>Guests:</strong> {guestCount}
            </div>
            <div>
              🪑 <strong>Table:</strong>{' '}
              {selectedTableObj ? `Table #${selectedTableObj.tableNumber}` : 'None selected'}
            </div>
          </div>

          <div className="summary-advance-box">
            <div className="advance-row">
              <span className="advance-label">Advance Payable Now:</span>
              <span className="advance-amount">₹{advanceAmount}</span>
            </div>
            <p className="advance-note">
              50% advance required to confirm booking. Remaining 50% (₹{totalAmount - advanceAmount}) paid at restaurant.
            </p>
          </div>

          {orderError && <div className="alert alert-error">{orderError}</div>}

          <button
            type="button"
            className="btn-primary proceed-booking-btn"
            disabled={submitting || !selectedTableId}
            onClick={handleSubmitOrder}
          >
            {submitting ? 'Creating Order...' : (
              <>
                Proceed to Payment <ArrowRight size={18} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Booking;
