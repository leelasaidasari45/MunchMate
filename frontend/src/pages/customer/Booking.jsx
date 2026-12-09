import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Clock,
  Users,
  Check,
  AlertCircle,
  ArrowRight,
  ShoppingCart,
  CreditCard,
  Info,
  FileText,
  Star,
  Wallet,
  Truck,
  ShieldCheck,
  Headphones,
  Smile,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { getAvailableTables, createOrder } from '../../services/api';
import '../../styles/Booking.css';

// ============================================================================
// 📸 OPTIONAL HERO IMAGE URL CONFIGURATION
// Paste a custom "Reserved Table" dining image URL below if desired.
// If left empty (""), it uses the selected restaurant's cover image or a warm backdrop.
// ============================================================================
export const BOOKING_HERO_IMAGE = '';

// Helper to format today's date in YYYY-MM-DD
const getTodayString = () => new Date().toISOString().split('T')[0];

const Booking = () => {
  const navigate = useNavigate();
  const { cartItems, cartRestaurant, cartTotal, cartCount } = useCart();

  // Booking form state (preserved)
  const [bookingDate, setBookingDate] = useState(getTodayString());
  const [arrivalTime, setArrivalTime] = useState('19:30');
  const [guestCount, setGuestCount] = useState(2);
  const [specialRequests, setSpecialRequests] = useState('');

  // Table selection state (preserved)
  const [availableTables, setAvailableTables] = useState([]);
  const [selectedTableId, setSelectedTableId] = useState('');
  const [loadingTables, setLoadingTables] = useState(false);
  const [tableError, setTableError] = useState('');

  // Submission state (preserved)
  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState('');

  // Billing breakdown (matching backend order model: total = subtotal + 5% tax)
  const tax = Math.round(cartTotal * 0.05);
  const totalAmount = cartTotal + tax;
  const advanceAmount = Math.round(totalAmount * 0.5);
  const remainingAmount = totalAmount - advanceAmount;

  // If cart is empty, redirect back to cart (preserved)
  useEffect(() => {
    if (!cartItems || cartItems.length === 0 || !cartRestaurant) {
      navigate('/cart');
    }
  }, [cartItems, cartRestaurant, navigate]);

  // Fetch available tables whenever date, time, or guest count changes (preserved)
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

  // Order submission & navigation to payment (preserved)
  const handleSubmitOrder = async (e) => {
    e.preventDefault();

    if (!bookingDate) {
      setOrderError('Please select a valid booking date.');
      return;
    }
    if (!arrivalTime) {
      setOrderError('Please select an arrival time.');
      return;
    }
    if (!selectedTableId) {
      setOrderError('Please select an available table to proceed.');
      return;
    }

    try {
      setSubmitting(true);
      setOrderError('');

      // Map cart items into backend Order schema format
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

  const heroBannerImg = BOOKING_HERO_IMAGE || cartRestaurant?.coverImage || '';
  const cuisineText = Array.isArray(cartRestaurant?.cuisine)
    ? cartRestaurant.cuisine.join(', ')
    : cartRestaurant?.cuisine || 'Multi-Cuisine';
  const restaurantRating = cartRestaurant?.rating || 4.7;

  return (
    <div className="booking-redesign-page">
      <div className="booking-page-container">
        {/* ──────────────────────────────────────────────────────────────────── */}
        {/* SECTION 2: BOOKING HERO BANNER                                       */}
        {/* ──────────────────────────────────────────────────────────────────── */}
        <section className="booking-hero-banner">
          {heroBannerImg ? (
            <img
              src={heroBannerImg}
              alt="Reserved dining table ambience"
              className="booking-hero-bg-img"
            />
          ) : (
            <div className="booking-hero-bg-fallback" />
          )}
          <div className="booking-hero-overlay" />

          <div className="booking-hero-content">
            <h1 className="booking-hero-title">Table Booking</h1>
            <p className="booking-hero-subtitle">
              Reserve your table for a delightful dining experience!
            </p>
            <div className="booking-hero-underline" aria-hidden="true" />
          </div>
        </section>

        {/* ──────────────────────────────────────────────────────────────────── */}
        {/* SECTION 3: BOOKING PROGRESS INDICATOR                                */}
        {/* ──────────────────────────────────────────────────────────────────── */}
        <nav className="booking-progress-tracker" aria-label="Booking Progress">
          <div className="progress-step completed" onClick={() => navigate('/cart')}>
            <div className="progress-circle">
              <ShoppingCart size={18} />
            </div>
            <span className="progress-label">Cart</span>
          </div>

          <div className="progress-connector active" />

          <div className="progress-step active">
            <div className="progress-circle">
              <Calendar size={18} />
            </div>
            <span className="progress-label">Table Booking</span>
          </div>

          <div className="progress-connector" />

          <div className="progress-step">
            <div className="progress-circle">
              <CreditCard size={18} />
            </div>
            <span className="progress-label">Payment</span>
          </div>

          <div className="progress-connector" />

          <div className="progress-step">
            <div className="progress-circle">
              <Check size={18} />
            </div>
            <span className="progress-label">Confirmation</span>
          </div>
        </nav>

        {/* ──────────────────────────────────────────────────────────────────── */}
        {/* MAIN TWO-COLUMN WORKSPACE: DETAILS (LEFT) + ORDER SUMMARY (RIGHT)   */}
        {/* ──────────────────────────────────────────────────────────────────── */}
        <div className="booking-workspace-grid">
          {/* SECTION 4: SELECT YOUR DETAILS (LEFT CARD) */}
          <div className="booking-details-card">
            <div className="details-card-header">
              <div className="details-icon-bubble">
                <Calendar size={22} color="#E8440A" />
              </div>
              <div>
                <h2 className="details-card-title">Select Your Details</h2>
                <p className="details-card-subtitle">
                  Choose your preferred date, time and table for a perfect dining experience.
                </p>
              </div>
            </div>

            {/* A. Date, B. Time & Guests */}
            <div className="details-inputs-grid">
              {/* Select Date */}
              <div className="detail-field-group">
                <label htmlFor="bookingDate" className="detail-field-label">
                  <Calendar size={15} color="#E8440A" />
                  <span>Select Date</span>
                </label>
                <div className="detail-input-box">
                  <input
                    id="bookingDate"
                    type="date"
                    className="detail-native-input"
                    min={getTodayString()}
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Select Time */}
              <div className="detail-field-group">
                <label htmlFor="arrivalTime" className="detail-field-label">
                  <Clock size={15} color="#E8440A" />
                  <span>Select Time</span>
                </label>
                <div className="detail-input-box">
                  <input
                    id="arrivalTime"
                    type="time"
                    className="detail-native-input"
                    value={arrivalTime}
                    onChange={(e) => setArrivalTime(e.target.value)}
                    required
                  />
                </div>
                {cartRestaurant?.openingTime && cartRestaurant?.closingTime && (
                  <span className="detail-field-hint">
                    Open {cartRestaurant.openingTime} – {cartRestaurant.closingTime}
                  </span>
                )}
              </div>

              {/* Number of Guests */}
              <div className="detail-field-group">
                <label htmlFor="guestCount" className="detail-field-label">
                  <Users size={15} color="#E8440A" />
                  <span>Guests</span>
                </label>
                <div className="detail-input-box">
                  <input
                    id="guestCount"
                    type="number"
                    min={1}
                    max={20}
                    className="detail-native-input"
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            {/* C. Select Table */}
            <div className="select-table-section">
              <div className="detail-field-label" style={{ marginBottom: '0.85rem' }}>
                <Users size={16} color="#E8440A" />
                <span>Select Table</span>
              </div>

              {tableError && (
                <div className="booking-alert-error">
                  <AlertCircle size={16} />
                  <span>{tableError}</span>
                </div>
              )}

              {loadingTables ? (
                <div className="tables-loading-state">
                  Checking live table availability...
                </div>
              ) : availableTables.length === 0 ? (
                <div className="booking-alert-warning">
                  <AlertCircle size={18} />
                  <span>
                    No tables are available for {guestCount} guests at {arrivalTime} on {bookingDate}.
                    Please adjust your arrival time or party size.
                  </span>
                </div>
              ) : (
                <div className="table-cards-grid">
                  {availableTables.map((table) => {
                    const isSelected = table._id === selectedTableId;
                    return (
                      <button
                        key={table._id}
                        type="button"
                        className={`table-option-card ${isSelected ? 'selected' : ''}`}
                        onClick={() => setSelectedTableId(table._id)}
                      >
                        {isSelected && (
                          <span className="table-check-circle" aria-hidden="true">
                            <Check size={12} strokeWidth={3} />
                          </span>
                        )}
                        <span className="table-option-name">Table {table.tableNumber}</span>
                        <span className="table-option-capacity">({table.capacity} seats)</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Optional Special Requests */}
            <div className="special-requests-block">
              <label htmlFor="specialRequests" className="detail-field-label">
                <span>Special Requests (Optional)</span>
              </label>
              <textarea
                id="specialRequests"
                className="special-requests-textarea"
                rows={2}
                placeholder="e.g. Window seat preferred, celebrating birthday, baby chair needed..."
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
              />
            </div>

            {/* SECTION 5: TABLE RESERVATION INFORMATION */}
            <div className="reservation-info-banner">
              <div className="reservation-info-icon">
                <Info size={16} color="#FFFFFF" />
              </div>
              <p>
                Your table will be reserved for <strong>15 minutes</strong> after the selected time.
              </p>
            </div>
          </div>

          {/* SECTION 6, 7 & 8: ORDER SUMMARY SIDEBAR (RIGHT CARD) */}
          <aside className="order-summary-sidebar">
            <div className="order-summary-card">
              <div className="summary-card-header">
                <div className="summary-icon-bubble">
                  <FileText size={20} color="#E8440A" />
                </div>
                <h2 className="summary-card-title">Order Summary</h2>
              </div>

              {/* Restaurant Info */}
              {cartRestaurant && (
                <div className="summary-restaurant-box">
                  <div className="summary-rest-thumb">
                    {cartRestaurant.coverImage || cartRestaurant.logo ? (
                      <img
                        src={cartRestaurant.coverImage || cartRestaurant.logo}
                        alt={cartRestaurant.restaurantName}
                      />
                    ) : (
                      <span>🍽️</span>
                    )}
                  </div>
                  <div className="summary-rest-info">
                    <h3>{cartRestaurant.restaurantName}</h3>
                    <p className="summary-rest-cuisine">{cuisineText}</p>
                    <div className="summary-rest-rating">
                      <Star size={13} fill="#FFA800" color="#FFA800" />
                      <span>{restaurantRating}</span>
                      <span className="rest-items-count">• {cartCount} items</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Mini Items List */}
              <div className="summary-items-list">
                {cartItems.map((item) => (
                  <div key={item._id} className="summary-mini-item">
                    <span>
                      {item.quantity}x {item.foodName}
                    </span>
                    <span>₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              {/* Price Breakdown */}
              <div className="summary-totals-block">
                <div className="summary-cost-row">
                  <span>Items Subtotal</span>
                  <span>₹{cartTotal}</span>
                </div>
                <div className="summary-cost-row">
                  <span>GST &amp; Restaurant Taxes (5%)</span>
                  <span>₹{tax}</span>
                </div>
              </div>

              <div className="summary-grand-total-row">
                <span>Total Amount</span>
                <span className="grand-total-value">₹{totalAmount}</span>
              </div>

              {/* SECTION 7: 50% ADVANCE PAYMENT CARD */}
              <div className="advance-payable-box">
                <div className="advance-left">
                  <div className="advance-title-row">
                    <Wallet size={17} color="#E8440A" />
                    <span className="advance-title">Advance Payable (50%)</span>
                  </div>
                  <p className="advance-sub">Pay 50% online to confirm your booking.</p>
                </div>
                <div className="advance-price-value">₹{advanceAmount}</div>
              </div>

              {orderError && (
                <div className="booking-alert-error" style={{ marginTop: '0.85rem' }}>
                  <AlertCircle size={16} />
                  <span>{orderError}</span>
                </div>
              )}

              {/* SECTION 8: PROCEED TO PAYMENT BUTTON */}
              <button
                type="button"
                className="btn-proceed-payment"
                disabled={submitting || !selectedTableId}
                onClick={handleSubmitOrder}
              >
                {submitting ? (
                  'Creating Booking...'
                ) : (
                  <>
                    <span>Proceed to Payment</span>
                    <ArrowRight size={18} />
                  </>
                )}
              </button>

              <p className="remaining-payment-note">
                The remaining amount (<strong>₹{remainingAmount}</strong>) will be paid directly at
                the restaurant.
              </p>
            </div>
          </aside>
        </div>

        {/* ──────────────────────────────────────────────────────────────────── */}
        {/* SECTION 9: SERVICE HIGHLIGHTS                                        */}
        {/* ──────────────────────────────────────────────────────────────────── */}
        <section className="booking-highlights-bar">
          <div className="highlight-item">
            <div className="highlight-icon-wrap">
              <Truck size={24} color="#E8440A" />
            </div>
            <div>
              <h4>Fast Delivery</h4>
              <p>Get your food quickly.</p>
            </div>
          </div>

          <div className="highlight-divider" />

          <div className="highlight-item">
            <div className="highlight-icon-wrap">
              <ShieldCheck size={24} color="#E8440A" />
            </div>
            <div>
              <h4>Secure Payments</h4>
              <p>Shop with confidence.</p>
            </div>
          </div>

          <div className="highlight-divider" />

          <div className="highlight-item">
            <div className="highlight-icon-wrap">
              <Headphones size={24} color="#E8440A" />
            </div>
            <div>
              <h4>24/7 Support</h4>
              <p>We're here to help.</p>
            </div>
          </div>

          <div className="highlight-divider" />

          <div className="highlight-item">
            <div className="highlight-icon-wrap">
              <Smile size={24} color="#E8440A" />
            </div>
            <div>
              <h4>Enjoy Your Meal</h4>
              <p>Because you deserve it!</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Booking;
