import { Link } from 'react-router-dom';
import { Clock, ShieldCheck, ChefHat, Sparkles, XCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import '../../styles/AboutContact.css';

const About = () => {
  return (
    <div className="about-page">
      {/* ─── Hero ───────────────────────────────────────────────────────────── */}
      <section className="info-page-hero">
        <span className="info-hero-badge">Our Mission</span>
        <h1 className="info-hero-title">
          Eliminating Restaurant Wait Times with Intelligent Pre-Ordering
        </h1>
        <p className="info-hero-desc">
          MunchMate bridges the gap between busy diners and fine restaurants. We ensure your table is reserved and your meals are cooked fresh right before you step through the door.
        </p>
      </section>

      <div className="info-content-container">
        {/* ─── The Problem vs Solution ────────────────────────────────────────── */}
        <div className="mission-grid">
          <div className="mission-text">
            <h2>Dine-In Shouldn't Mean Waiting 45 Minutes for Food</h2>
            <p>
              Traditional dining often comes with frustrating delays: standing in line for a table, waiting 15 minutes to flag down a waiter for menus, and waiting another 30-40 minutes while the kitchen prepares dishes during peak hours.
            </p>
            <p>
              MunchMate flips this script. By scheduling your arrival time in advance, restaurants can synchronize their kitchen prep. Your food begins cooking at the exact right minute so it arrives sizzling hot as soon as you sit down.
            </p>
            <div style={{ marginTop: '1.5rem' }}>
              <Link to="/home" className="btn-primary">
                Browse Restaurants <ArrowRight size={16} style={{ display: 'inline', marginLeft: '4px' }} />
              </Link>
            </div>
          </div>

          <div className="mission-visual-box">
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1.25rem', color: 'var(--text-primary)' }}>
              Traditional vs MunchMate
            </h3>

            <div className="comparison-row">
              <XCircle size={22} className="comp-icon-old" />
              <div>
                <div className="comp-title">The Old Way</div>
                <div className="comp-desc">
                  Walk in → Wait 20 mins for table → Order → Wait 35 mins for food. Total wait: ~55 minutes.
                </div>
              </div>
            </div>

            <div className="comparison-row">
              <CheckCircle2 size={22} className="comp-icon-new" />
              <div>
                <div className="comp-title">The MunchMate Way</div>
                <div className="comp-desc">
                  Pre-order online → Table reserved → Kitchen cooks ahead → Food served on arrival. Wait: 0 minutes!
                </div>
              </div>
            </div>

            <div className="comparison-row">
              <CheckCircle2 size={22} className="comp-icon-new" />
              <div>
                <div className="comp-title">Fair 50% Advance Model</div>
                <div className="comp-desc">
                  Both diner and restaurant have skin in the game. Zero no-shows, zero wasted food.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ─── Core Pillars ───────────────────────────────────────────────────── */}
        <div className="pillars-section">
          <div style={{ textAlign: 'center' }}>
            <span className="info-hero-badge">Core Pillars</span>
            <h2 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              Built For Diners & Kitchens
            </h2>
          </div>

          <div className="pillars-grid">
            <div className="pillar-card">
              <div className="pillar-icon">
                <Clock size={26} />
              </div>
              <h3>Real-Time Kitchen Sync</h3>
              <p>
                Our proprietary preparation calculator estimates prep duration and signals the kitchen to begin cooking just in time for your arrival.
              </p>
            </div>

            <div className="pillar-card">
              <div className="pillar-icon">
                <ChefHat size={26} />
              </div>
              <h3>Guaranteed Tables</h3>
              <p>
                Direct table selection guarantees that your party of 2, 4, or 10 has a dedicated table waiting with zero lobby queue.
              </p>
            </div>

            <div className="pillar-card">
              <div className="pillar-icon">
                <ShieldCheck size={26} />
              </div>
              <h3>Zero Food Waste</h3>
              <p>
                Restaurants can organize ingredients and cooking batches accurately, preventing wasted food and reducing operational stress.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
