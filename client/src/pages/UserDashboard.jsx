import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import { getPizzas } from '../api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const EMOJI_MAP = {
  margherita: '🍅',
  bbq_chicken: '🍗',
  veggie_supreme: '🥦',
  pepperoni: '🍕',
  pesto_garden: '🌿',
  spicy_inferno: '🌶️',
  vegan_delight: '🥑',
  four_cheese: '🧀',
};

const DEFAULT_EMOJI = '🍕';
const CATEGORIES = ['all', 'veg', 'non-veg', 'vegan'];

export default function UserDashboard() {
  const [pizzas, setPizzas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const { addToCart } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    fetchPizzas();
  }, [activeCategory]);

  const fetchPizzas = async () => {
    setLoading(true);
    try {
      const res = await getPizzas(activeCategory === 'all' ? '' : activeCategory);
      setPizzas(res.data.pizzas);
    } catch {
      toast.error('Failed to load pizzas');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (pizza) => {
    addToCart({
      type: 'preset',
      pizzaId: pizza._id,
      pizzaName: pizza.name,
      price: pizza.price,
      emoji: EMOJI_MAP[pizza.image] || DEFAULT_EMOJI,
    });
    toast.success(`${pizza.name} added to cart! 🛒`);
  };

  return (
    <>
      <Navbar />
      <div className="page-wrapper">
        <div className="container">
          <div className="page-header">
            <h1 className="page-title">🍕 Our Pizza Menu</h1>
            <p className="page-subtitle">Hello, <strong>{user?.name.split(' ')[0]}</strong>! Choose from our fresh varieties or build your own.</p>
          </div>

          {/* Custom Pizza Banner */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(255,107,53,0.12), rgba(233,69,96,0.08))',
            border: '1px solid rgba(255,107,53,0.25)',
            borderRadius: 'var(--radius-lg)',
            padding: '24px 28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 16,
            marginBottom: 32,
          }}>
            <div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: 4 }}>🎨 Want Something Custom?</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Build your perfect pizza from scratch — choose base, sauce, cheese, and toppings!
              </p>
            </div>
            <Link to="/build-pizza" className="btn btn-primary">Build My Pizza →</Link>
          </div>

          {/* Category Filter */}
          <div className="category-filter">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                className={`category-btn ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat)}
                id={`filter-${cat}`}
              >
                {cat === 'all' && '🍕 All'}
                {cat === 'veg' && '🥦 Veg'}
                {cat === 'non-veg' && '🍗 Non-Veg'}
                {cat === 'vegan' && '🥑 Vegan'}
              </button>
            ))}
          </div>

          {/* Pizza Grid */}
          {loading ? (
            <div className="empty-state">
              <div className="spinner" style={{ margin: '0 auto 16px' }} />
              <p>Loading delicious pizzas...</p>
            </div>
          ) : pizzas.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🍕</div>
              <h3>No pizzas found</h3>
              <p>Try a different category</p>
            </div>
          ) : (
            <div className="pizza-grid">
              {pizzas.map(pizza => (
                <div key={pizza._id} className="pizza-card">
                  <div className="pizza-card-img">
                    <span>{EMOJI_MAP[pizza.image] || DEFAULT_EMOJI}</span>
                    <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <span className={`pizza-card-badge badge-${pizza.category.replace('-', '-')}`}>
                        {pizza.category === 'veg' ? '🥦 Veg' : pizza.category === 'non-veg' ? '🍗 Non-Veg' : '🥑 Vegan'}
                      </span>
                      {pizza.isPopular && (
                        <span className="pizza-card-badge badge-popular">🔥 Popular</span>
                      )}
                    </div>
                  </div>
                  <div className="pizza-card-body">
                    <h3 className="pizza-card-name">{pizza.name}</h3>
                    <p className="pizza-card-desc">{pizza.description}</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 16 }}>
                      {pizza.ingredients.slice(0, 3).map(ing => (
                        <span key={ing} style={{
                          background: 'rgba(255,255,255,0.05)',
                          border: '1px solid var(--border)',
                          borderRadius: 'var(--radius-full)',
                          padding: '2px 8px',
                          fontSize: '0.72rem',
                          color: 'var(--text-muted)',
                        }}>{ing}</span>
                      ))}
                    </div>
                    <div className="pizza-card-footer">
                      <div>
                        <span className="pizza-price">₹{pizza.price}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className="pizza-rating">⭐ {pizza.rating}</span>
                        <button
                          id={`add-to-cart-${pizza._id}`}
                          className="btn btn-primary btn-sm"
                          onClick={() => handleAddToCart(pizza)}
                        >
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
