import { Link } from 'react-router-dom';
import { ChefHat, TrendingUp, ShieldCheck, Clock, Users, ArrowRight, CheckCircle2 } from 'lucide-react';
import '../../styles/RestaurantLanding.css';

const RestaurantLanding = () => {
  return (
    <div className="restaurant-landing-page">
      {/* ─── Hero Section ────────────────────────────────────────────────────── */}
      <section className="partner-hero">
        <div className="partner-hero-content">
          <span className="partner-badge">Partner With MunchMate</span>
          <h1 className="partner-title">
            Fill Your Tables & <span>Eliminate Kitchen Chaos</span> With Scheduled Pre-Orders
          </h1>
          <p className="partner-subtitle">
            Say goodbye to unexpected rushes and costly diner no-shows. MunchMate pairs confirmed dine-in reservations with pre-ordered meals and guaranteed 50% advance payments.
          </p>

          <div className="partner-cta-row">
            <Link to="/restaurant/register" className="btn-primary">
              Register Your Restaurant <ArrowRight size={18} style={{ display: 'inline', marginLeft: '6px' }} />
            </Link>
            <Link to="/restaurant/login" className="btn-secondary-outline">
              Owner Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Highlights Banner ───────────────────────────────────────────────── */}
      <div className="partner-stats-bar">
        <div className="p-stat">
          <h3>0%</h3>
          <p>Uncompensated No-Shows</p>
        </div>
        <div className="p-stat">
          <h3>+35%</h3>
          <p>Faster Table Turnover</p>
        </div>
        <div className="p-stat">
          <h3>50%</h3>
          <p>Advance Deposit Guaranteed</p>
        </div>
      </div>

      {/* ─── Benefits Section ─────────────────────────────────────────────────── */}
      <section className="partner-benefits">
        <div style={{ textAlign: 'center' }}>
          <span className="info-hero-badge">Why Partner</span>
          <h2 style={{ fontSize: '2.4rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.5rem' }}>
            Transforming Dine-In Economics
          </h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '650px', margin: '0.5rem auto 0' }}>
            Built specifically to solve the biggest challenges faced by restaurant owners, head chefs, and floor managers.
          </p>
        </div>

        <div className="benefits-grid">
          <div className="benefit-card">
            <div className="benefit-icon">
              <ShieldCheck size={28} />
            </div>
            <h3>Guaranteed 50% Advance</h3>
            <p>
              Every scheduled booking requires customers to pay 50% online upfront. No more lost table capacity or unpaid wasted ingredients from ghost reservations.
            </p>
          </div>

          <div className="benefit-card">
            <div className="benefit-icon">
              <Clock size={28} />
            </div>
            <h3>Smooth Kitchen Pacing</h3>
            <p>
              Our system alerts your kitchen to start cooking based on dish prep duration and exact arrival times. No sudden 8:00 PM bottleneck — just continuous, planned preparation.
            </p>
          </div>

          <div className="benefit-card">
            <div className="benefit-icon">
              <TrendingUp size={28} />
            </div>
            <h3>Higher Table Turnover</h3>
            <p>
              Because customers don't wait 35 minutes for their food, they finish their meals comfortably and free up tables faster, increasing your peak-hour dining throughput by up to 35%.
            </p>
          </div>

          <div className="benefit-card">
            <div className="benefit-icon">
              <ChefHat size={28} />
            </div>
            <h3>Real-Time Kitchen Console</h3>
            <p>
              Dashboard tracks orders by status (`Scheduled` ➔ `Preparing` ➔ `Ready`). One-click status updates are immediately available to customers when they refresh.
            </p>
          </div>

          <div className="benefit-card">
            <div className="benefit-icon">
              <Users size={28} />
            </div>
            <h3>Custom Table Layouts</h3>
            <p>
              Easily configure your restaurant's tables by capacity and floor. Our smart booking engine prevents double bookings and assigns the best match automatically.
            </p>
          </div>

          <div className="benefit-card">
            <div className="benefit-icon">
              <CheckCircle2 size={28} />
            </div>
            <h3>Easy 5-Minute Setup</h3>
            <p>
              Register your owner account, upload your food menu and pictures, set your opening hours, and start receiving pre-orders the very same day.
            </p>
          </div>
        </div>

        {/* CTA bottom */}
        <div style={{ textAlign: 'center', marginTop: '4rem' }}>
          <Link to="/restaurant/register" className="btn-primary" style={{ padding: '0.9rem 2.5rem', fontSize: '1.05rem' }}>
            Get Started Now — It's Free to Register →
          </Link>
        </div>
      </section>
    </div>
  );
};

export default RestaurantLanding;
