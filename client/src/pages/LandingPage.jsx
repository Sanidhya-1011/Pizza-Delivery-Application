import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

const features = [
  { icon: '🍕', title: 'Fresh Ingredients', desc: 'Every pizza is made with premium, locally-sourced ingredients for maximum flavor.' },
  { icon: '⚡', title: 'Fast Delivery', desc: 'Hot and fresh at your doorstep within 30 minutes. We guarantee it.' },
  { icon: '🎨', title: 'Custom Builder', desc: 'Design your perfect pizza with our step-by-step custom pizza builder.' },
  { icon: '🔐', title: 'Secure Payment', desc: 'Pay securely with Razorpay. Your payment data is always protected.' },
  { icon: '📦', title: 'Track Your Order', desc: 'Real-time order tracking from kitchen to your doorstep.' },
  { icon: '⭐', title: 'Top Rated', desc: 'Rated 4.9/5 by thousands of happy customers across the city.' },
];

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <main>
        {/* Hero */}
        <section className="hero">
          <div className="hero-visual">🍕</div>
          <div className="container">
            <div className="hero-content">
              <div className="hero-badge">
                🔥 Now Delivering in Your City
              </div>
              <h1 className="hero-title">
                Pizza That <br />
                <span className="highlight">Makes You Smile</span>
              </h1>
              <p className="hero-desc">
                Craft your perfect pizza from scratch or choose from our chef-curated varieties.
                Fresh ingredients, blazing fast delivery, and every bite absolutely worth it.
              </p>
              <div className="hero-actions">
                <Link to="/register" className="btn btn-primary btn-lg">
                  🍕 Order Now
                </Link>
                <Link to="/login" className="btn btn-secondary btn-lg">
                  Sign In
                </Link>
              </div>

              <div style={{ display: 'flex', gap: 32, marginTop: 48, flexWrap: 'wrap' }}>
                {[['10K+', 'Happy Customers'], ['30min', 'Avg Delivery'], ['4.9★', 'Rating'], ['50+', 'Varieties']].map(([val, label]) => (
                  <div key={label}>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)' }}>{val}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="features-section">
          <div className="container">
            <h2 className="section-title">Why Choose <span style={{ color: 'var(--primary)' }}>PizzaHub?</span></h2>
            <p className="section-subtitle">We're not just a pizza app — we're an experience crafted with love.</p>
            <div className="features-grid">
              {features.map(f => (
                <div key={f.title} className="feature-card">
                  <div className="feature-icon">{f.icon}</div>
                  <h3 className="feature-title">{f.title}</h3>
                  <p className="feature-desc">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section style={{ padding: '100px 0', textAlign: 'center', background: 'var(--bg-primary)' }}>
          <div className="container">
            <div style={{
              background: 'linear-gradient(135deg, rgba(255,107,53,0.1), rgba(233,69,96,0.1))',
              border: '1px solid rgba(255,107,53,0.2)',
              borderRadius: 'var(--radius-xl)',
              padding: '60px 40px',
              maxWidth: 700,
              margin: '0 auto',
            }}>
              <div style={{ fontSize: '4rem', marginBottom: 16 }}>🍕</div>
              <h2 style={{ fontSize: '2.2rem', marginBottom: 16 }}>Ready to Get Started?</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 32, fontSize: '1rem' }}>
                Create your account in seconds and start building your dream pizza.
              </p>
              <Link to="/register" className="btn btn-primary btn-lg">
                Create Free Account →
              </Link>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer style={{
          background: 'var(--bg-secondary)',
          borderTop: '1px solid var(--border)',
          padding: '40px 0',
          textAlign: 'center',
          color: 'var(--text-muted)',
          fontSize: '0.875rem',
        }}>
          <div className="container">
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)', marginBottom: 8 }}>🍕 PizzaHub</div>
            <p>© {new Date().getFullYear()} PizzaHub. Built with ❤️ and 🍕</p>
          </div>
        </footer>
      </main>
    </>
  );
}
