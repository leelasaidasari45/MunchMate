import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Send, HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { submitContactForm } from '../../services/api';
import '../../styles/AboutContact.css';

const FAQS = [
  {
    q: 'How does the arrival time & preparation calculation work?',
    a: 'When you select an arrival time (e.g. 7:30 PM), our algorithm subtracts the restaurant’s average dish prep duration (e.g. 25 mins) to notify the kitchen to fire up the burners at 7:05 PM. Your dishes arrive hot right when you sit down.',
  },
  {
    q: 'Why is there a 50% advance payment?',
    a: 'Since restaurants prepare high-quality, customized food strictly according to your reservation, the 50% advance ensures confirmed intent, avoids costly food wastage, and guarantees your reserved table. The remaining 50% is paid after your meal.',
  },
  {
    q: 'Can I cancel or reschedule my reservation?',
    a: 'Yes! You can cancel your order directly from the Live Order Tracker page as long as the status is "Confirmed" or "Scheduled" before the kitchen starts cooking.',
  },
  {
    q: 'What happens if I arrive earlier or later than scheduled?',
    a: 'If you arrive a few minutes early, your table is held for you and food will be ready at your booked time. If you expect a delay, contact the restaurant directly via the phone number listed on your booking.',
  },
];

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ text: '', type: '' });
  const [openFaq, setOpenFaq] = useState(null);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (statusMsg.text) setStatusMsg({ text: '', type: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.email.trim() || !formData.subject.trim() || !formData.message.trim()) {
      return setStatusMsg({ text: 'Please fill in all fields.', type: 'error' });
    }

    try {
      setLoading(true);
      setStatusMsg({ text: '', type: '' });

      await submitContactForm(formData);

      setStatusMsg({
        text: 'Thank you! Your message has been received. Our team will get back to you shortly.',
        type: 'success',
      });
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setStatusMsg({
        text: err.response?.data?.message || 'Failed to send message. Please try again.',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleFaq = (idx) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  return (
    <div className="contact-page">
      {/* ─── Hero ───────────────────────────────────────────────────────────── */}
      <section className="info-page-hero">
        <span className="info-hero-badge">Get In Touch</span>
        <h1 className="info-hero-title">We'd Love to Hear From You</h1>
        <p className="info-hero-desc">
          Have questions about your booking, feedback about a dining experience, or looking to partner your restaurant with MunchMate?
        </p>
      </section>

      <div className="info-content-container">
        {/* ─── Contact Form + Info Card ───────────────────────────────────────── */}
        <div className="contact-layout">
          {/* Form */}
          <div className="contact-form-card">
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.4rem', color: 'var(--text-primary)' }}>
              Send Us a Message
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '1.5rem' }}>
              Fill out the form below and we will respond within 24 hours.
            </p>

            {statusMsg.text && (
              <div className={`alert ${statusMsg.type === 'success' ? 'alert-success' : 'alert-error'}`}>
                {statusMsg.text}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Your Name</label>
                <input
                  type="text"
                  name="name"
                  className="form-input"
                  placeholder="Rahul Sharma"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  name="email"
                  className="form-input"
                  placeholder="rahul@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Subject</label>
                <input
                  type="text"
                  name="subject"
                  className="form-input"
                  placeholder="e.g. Booking inquiry or feedback"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Message</label>
                <textarea
                  name="message"
                  className="form-input"
                  rows={4}
                  placeholder="How can we help you?"
                  value={formData.message}
                  onChange={handleChange}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn-primary"
                style={{ width: '100%', padding: '0.85rem', display: 'flex', justifyContent: 'center', gap: '0.5rem', alignItems: 'center' }}
                disabled={loading}
              >
                <Send size={16} /> {loading ? 'Sending Message...' : 'Send Message'}
              </button>
            </form>
          </div>

          {/* Contact Details Card */}
          <div className="contact-info-card">
            <h3>Support & Office</h3>

            <div className="contact-detail-row">
              <Mail size={20} />
              <div>
                <div className="detail-label">Support Email</div>
                <div className="detail-val">leelasaidasari45@gmail.com</div>
              </div>
            </div>

            <div className="contact-detail-row">
              <Phone size={20} />
              <div>
                <div className="detail-label">Customer Helpline</div>
                <div className="detail-val">+91 7569621094 (10 AM - 10 PM)</div>
              </div>
            </div>

            <div className="contact-detail-row">
              <MapPin size={20} />
              <div>
                <div className="detail-label">Headquarters</div>
                <div className="detail-val">
                  MunchMate Technologies Pvt Ltd.<br />
                  Hyderabad, Telangana<br />
                  500038
                </div>
              </div>
            </div>

            {/* Restaurant partner banner */}
            <div className="partner-box-inside">
              <h4>Restaurant Owners</h4>
              <p>
                Interested in boosting your dine-in table turnover and pre-orders? Join MunchMate as a restaurant partner today.
              </p>
              <Link to="/restaurant-partner" className="btn-primary" style={{ display: 'inline-block', fontSize: '0.85rem', padding: '0.5rem 1rem' }}>
                Join as Partner →
              </Link>
            </div>
          </div>
        </div>

        {/* ─── FAQ Accordion ──────────────────────────────────────────────────── */}
        <div className="faq-section">
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <span className="info-hero-badge">Got Questions?</span>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              Frequently Asked Questions
            </h2>
          </div>

          <div className="faq-list">
            {FAQS.map((faq, idx) => (
              <div key={idx} className="faq-item" onClick={() => toggleFaq(idx)}>
                <div className="faq-question">
                  <span>{faq.q}</span>
                  {openFaq === idx ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </div>
                {openFaq === idx && <p className="faq-answer">{faq.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
