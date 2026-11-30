import { Link } from 'react-router-dom';
import { ChefHat } from 'lucide-react';
import '../styles/Footer.css';

// ----------------------------------------------------------------------------
// 📷 FOOTER LOGO IMAGE URL CONFIGURATION
// If you want to use an image logo for the footer, paste the URL below.
// If left empty (""), the sleek SVG chef hat + MunchMate brand mark is displayed.
// ----------------------------------------------------------------------------
const FOOTER_LOGO_IMAGE = "https://i.ibb.co/TB9BGkcc/Munch-Mate-Smart-Dining-Logo.png";

const Footer = () => {
  return (
    <footer className="footer-redesign">
      <div className="footer-inner">
        {/* Top Row: Brand, Nav Links, Social Icons */}
        <div className="footer-top-row">
          {/* Brand & Tagline */}
          <div className="footer-brand-box">
            <Link to="/" className="footer-brand-link">
              {FOOTER_LOGO_IMAGE ? (
                <img
                  src={FOOTER_LOGO_IMAGE}
                  alt="MunchMate"
                  className="footer-logo-img"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    const fallback = e.currentTarget.parentElement.querySelector('.footer-logo-fallback');
                    if (fallback) fallback.style.display = 'flex';
                  }}
                />
              ) : null}
              <div className="footer-logo-fallback" style={{ display: FOOTER_LOGO_IMAGE ? 'none' : 'flex' }}>
                <div className="footer-hat-icon">
                  <ChefHat size={20} color="#E8440A" strokeWidth={2.4} />
                </div>
                <span className="footer-logo-title">MunchMate</span>
              </div>
            </Link>
            <p className="footer-brand-tagline">Skip The Queue, Not The Flavor.</p>
          </div>

          {/* Quick Links */}
          <nav className="footer-nav-links" aria-label="Footer Navigation">
            <Link to="/about" className="footer-link">About</Link>
            <Link to="/about#faqs" className="footer-link">FAQs</Link>
            <Link to="/contact" className="footer-link">Contact</Link>
            <Link to="/about#privacy" className="footer-link">Privacy Policy</Link>
            <Link to="/about#terms" className="footer-link">Terms of Service</Link>
          </nav>

          {/* Social Icons (Instagram, X, YouTube, LinkedIn) */}
          <div className="footer-social-icons">
            {/* Instagram */}
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="social-icon-btn"
              aria-label="Instagram"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
              </svg>
            </a>

            {/* X / Twitter */}
            <a
              href="https://x.com"
              target="_blank"
              rel="noopener noreferrer"
              className="social-icon-btn"
              aria-label="X (Twitter)"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
            </a>

            {/* YouTube */}
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noopener noreferrer"
              className="social-icon-btn"
              aria-label="YouTube"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path>
                <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon>
              </svg>
            </a>

            {/* LinkedIn */}
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="social-icon-btn"
              aria-label="LinkedIn"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
                <rect x="2" y="9" width="4" height="12"></rect>
                <circle cx="4" cy="4" r="2"></circle>
              </svg>
            </a>
          </div>
        </div>

        {/* Discreet Partner Link to preserve existing restaurant partner access */}
        <div className="footer-extra-links">
          <span>Are you a restaurant owner?</span>
          <Link to="/restaurant/login">Owner Login</Link>
          <span>•</span>
          <Link to="/restaurant/register">Register Restaurant</Link>
        </div>

        {/* Bottom Copyright */}
        <div className="footer-bottom-row">
          <p>© 2026 MunchMate. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
