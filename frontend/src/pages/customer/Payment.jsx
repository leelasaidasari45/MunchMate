import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CreditCard, Smartphone, Building, ShieldCheck, CheckCircle2, ArrowRight } from 'lucide-react';
import { getOrderById, processPayment } from '../../services/api';
import { useCart } from '../../context/CartContext';
import Loader from '../../components/Loader';
import '../../styles/Payment.css';

const Payment = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { clearCart } = useCart();

  const orderId = searchParams.get('orderId');

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Selected method: 'UPI' | 'Card' | 'Net Banking'
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [upiId, setUpiId] = useState('muncher@okhdfcbank');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8821');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('888');

  // Payment execution state
  const [processing, setProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (!orderId) {
      navigate('/home');
      return;
    }

    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError('');
        const { data } = await getOrderById(orderId);
        setOrder(data.order || data);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load order details.');
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId, navigate]);

  const handlePay = async (e) => {
    e.preventDefault();

    try {
      setProcessing(true);
      setError('');

      // Simulate network gateway delay for realistic feel
      await new Promise((res) => setTimeout(res, 1200));

      await processPayment(orderId, { paymentMethod });

      // Clear customer cart state
      clearCart();
      setIsSuccess(true);

      // Redirect after showing success screen
      setTimeout(() => {
        navigate(`/order/${orderId}`);
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Payment processing failed. Try again.');
      setProcessing(false);
    }
  };

  if (loading) return <Loader />;

  if (isSuccess) {
    return (
      <div className="payment-page">
        <div className="payment-success-card">
          <div className="success-icon-wrap">
            <CheckCircle2 size={42} />
          </div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '0.5rem' }}>
            Payment Successful!
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            50% Advance received. Your table and fresh kitchen prep are confirmed!
          </p>
          <div className="alert alert-success" style={{ margin: '0 auto 1.5rem' }}>
            Redirecting to live order tracker...
          </div>
        </div>
      </div>
    );
  }

  if (error && !order) {
    return (
      <div className="payment-page">
        <div className="alert alert-error">{error}</div>
      </div>
    );
  }

  const restaurantName = order.restaurant?.restaurantName || 'Restaurant';
  const tableNum = order.table?.tableNumber || 'Assigned';

  return (
    <div className="payment-page">
      <div className="payment-header">
        <h1 className="payment-title">Complete Advance Payment</h1>
        <p className="payment-subtitle">
          Secure dummy payment gateway to confirm your table & scheduled kitchen prep.
        </p>
      </div>

      <div className="payment-container-grid">
        {/* ─── Payment Methods Card ─────────────────────────────────────────── */}
        <div className="payment-card">
          <div className="payment-method-tabs">
            <button
              type="button"
              className={`pm-tab-btn ${paymentMethod === 'UPI' ? 'active' : ''}`}
              onClick={() => setPaymentMethod('UPI')}
            >
              <Smartphone size={18} />
              <span>UPI / QR</span>
            </button>

            <button
              type="button"
              className={`pm-tab-btn ${paymentMethod === 'Card' ? 'active' : ''}`}
              onClick={() => setPaymentMethod('Card')}
            >
              <CreditCard size={18} />
              <span>Credit / Debit Card</span>
            </button>

            <button
              type="button"
              className={`pm-tab-btn ${paymentMethod === 'Net Banking' ? 'active' : ''}`}
              onClick={() => setPaymentMethod('Net Banking')}
            >
              <Building size={18} />
              <span>Net Banking</span>
            </button>
          </div>

          <form onSubmit={handlePay} className="payment-form-panel">
            <div className="demo-gateway-badge">
              <ShieldCheck size={16} /> Test Gateway: Safe simulator for instant confirmation.
            </div>

            {paymentMethod === 'UPI' && (
              <div>
                <label className="form-label">Virtual Payment Address (VPA / UPI ID)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. yourname@oksbi"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  required
                />
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                  Supports Google Pay, PhonePe, Paytm, and BHIM
                </p>
              </div>
            )}

            {paymentMethod === 'Card' && (
              <div>
                <div className="form-group">
                  <label className="form-label">Card Number</label>
                  <input
                    type="text"
                    className="form-input"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    required
                  />
                </div>
                <div className="card-cvv-row">
                  <div className="form-group">
                    <label className="form-label">Expiry (MM/YY)</label>
                    <input
                      type="text"
                      className="form-input"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">CVV</label>
                    <input
                      type="password"
                      maxLength={4}
                      className="form-input"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'Net Banking' && (
              <div>
                <label className="form-label">Select Popular Bank</label>
                <select className="form-input" defaultValue="HDFC Bank">
                  <option value="HDFC Bank">HDFC Bank</option>
                  <option value="State Bank of India">State Bank of India (SBI)</option>
                  <option value="ICICI Bank">ICICI Bank</option>
                  <option value="Axis Bank">Axis Bank</option>
                </select>
              </div>
            )}

            {error && <div className="alert alert-error" style={{ marginTop: '1rem' }}>{error}</div>}

            <button type="submit" className="pay-submit-btn" disabled={processing}>
              {processing ? 'Processing Payment...' : (
                <>
                  Pay ₹{order.advanceAmount} & Confirm Booking <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
        </div>

        {/* ─── Order Summary Review Card ─────────────────────────────────────── */}
        <div className="order-pay-summary">
          <h3>Order Overview</h3>

          <div className="summary-info-row">
            <span>Restaurant:</span>
            <span>{restaurantName}</span>
          </div>

          <div className="summary-info-row">
            <span>Date & Time:</span>
            <span>
              {new Date(order.bookingDate).toLocaleDateString()} at {order.arrivalTime}
            </span>
          </div>

          <div className="summary-info-row">
            <span>Table Reserved:</span>
            <span>Table #{tableNum} ({order.guestCount} guests)</span>
          </div>

          <div className="summary-info-row">
            <span>Total Bill Value:</span>
            <span>₹{order.totalAmount}</span>
          </div>

          <div className="pay-amount-highlight">
            <div className="pay-highlight-label">Advance Payable (50%)</div>
            <div className="pay-highlight-val">₹{order.advanceAmount}</div>
          </div>

          <p
            style={{
              fontSize: '0.8rem',
              color: 'var(--text-secondary)',
              marginTop: '1rem',
              textAlign: 'center',
            }}
          >
            Balance of <strong>₹{order.remainingAmount}</strong> is payable at the restaurant after dining.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Payment;
