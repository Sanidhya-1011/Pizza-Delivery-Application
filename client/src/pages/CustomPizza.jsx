import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import { useCart } from '../context/CartContext';

const BASES = [
  { name: 'Thin Crust', emoji: '🫓', desc: 'Light & crispy', price: 50 },
  { name: 'Thick Crust', emoji: '🍞', desc: 'Fluffy & soft', price: 60 },
  { name: 'Stuffed Crust', emoji: '🧀', desc: 'Cheese-filled edge', price: 80 },
  { name: 'Whole Wheat', emoji: '🌾', desc: 'Healthy whole grain', price: 70 },
  { name: 'Gluten-Free', emoji: '✨', desc: 'For sensitive diets', price: 90 },
];

const SAUCES = [
  { name: 'Classic Tomato', emoji: '🍅', desc: 'Tangy & rich', price: 20 },
  { name: 'BBQ Sauce', emoji: '🔥', desc: 'Smoky & bold', price: 25 },
  { name: 'Pesto', emoji: '🌿', desc: 'Fresh basil', price: 35 },
  { name: 'Alfredo', emoji: '🥛', desc: 'Creamy white', price: 30 },
  { name: 'Buffalo', emoji: '🌶️', desc: 'Spicy & tangy', price: 30 },
];

const CHEESES = [
  { name: 'Mozzarella', emoji: '🧀', desc: 'Classic stretchy', price: 40 },
  { name: 'Cheddar', emoji: '🟡', desc: 'Sharp & tangy', price: 45 },
  { name: 'Parmesan', emoji: '✨', desc: 'Nutty & hard', price: 50 },
  { name: 'Vegan Cheese', emoji: '🌱', desc: 'Plant-based', price: 60 },
  { name: 'Mixed Cheese', emoji: '🫕', desc: 'Best of all', price: 55 },
];

const VEGGIES = [
  { name: 'Bell Peppers', emoji: '🫑', price: 15 },
  { name: 'Onions', emoji: '🧅', price: 10 },
  { name: 'Mushrooms', emoji: '🍄', price: 20 },
  { name: 'Olives', emoji: '🫒', price: 25 },
  { name: 'Jalapeños', emoji: '🌶️', price: 20 },
  { name: 'Spinach', emoji: '🥬', price: 15 },
  { name: 'Corn', emoji: '🌽', price: 15 },
  { name: 'Sun-dried Tomatoes', emoji: '🍅', price: 30 },
];

const STEPS = ['Base', 'Sauce', 'Cheese', 'Veggies'];

export default function CustomPizza() {
  const [currentStep, setCurrentStep] = useState(0);
  const [selections, setSelections] = useState({ base: null, sauce: null, cheese: null, veggies: [] });
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const totalPrice = () => {
    let p = 199; // base custom pizza price
    if (selections.base) p += BASES.find(b => b.name === selections.base)?.price || 0;
    if (selections.sauce) p += SAUCES.find(s => s.name === selections.sauce)?.price || 0;
    if (selections.cheese) p += CHEESES.find(c => c.name === selections.cheese)?.price || 0;
    selections.veggies.forEach(v => { p += VEGGIES.find(vg => vg.name === v)?.price || 0; });
    return p;
  };

  const canProceed = () => {
    if (currentStep === 0) return !!selections.base;
    if (currentStep === 1) return !!selections.sauce;
    if (currentStep === 2) return !!selections.cheese;
    return true;
  };

  const handleSelect = (key, value) => {
    setSelections(prev => ({ ...prev, [key]: value }));
  };

  const toggleVeggie = (name) => {
    setSelections(prev => ({
      ...prev,
      veggies: prev.veggies.includes(name)
        ? prev.veggies.filter(v => v !== name)
        : [...prev.veggies, name],
    }));
  };

  const handleAddToCart = () => {
    if (!selections.base || !selections.sauce || !selections.cheese) {
      toast.error('Please complete all required steps first');
      return;
    }
    addToCart({
      type: 'custom',
      customPizza: {
        base: selections.base,
        sauce: selections.sauce,
        cheese: selections.cheese,
        veggies: selections.veggies,
        meats: [],
      },
      pizzaName: `Custom Pizza (${selections.base})`,
      price: totalPrice(),
      emoji: '🍕',
    });
    toast.success('Custom pizza added to cart! 🎨');
    navigate('/checkout');
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <>
            <h2 className="builder-step-title">🫓 Choose Your Base</h2>
            <p className="builder-step-subtitle">Select one of our 5 signature pizza bases</p>
            <div className="options-grid">
              {BASES.map(b => (
                <div
                  key={b.name}
                  id={`base-${b.name.replace(/\s/g, '-').toLowerCase()}`}
                  className={`option-card ${selections.base === b.name ? 'selected' : ''}`}
                  onClick={() => handleSelect('base', b.name)}
                >
                  <div className="option-emoji">{b.emoji}</div>
                  <div className="option-name">{b.name}</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', margin: '4px 0' }}>{b.desc}</div>
                  <div className="option-price">+₹{b.price}</div>
                </div>
              ))}
            </div>
          </>
        );
      case 1:
        return (
          <>
            <h2 className="builder-step-title">🍅 Choose Your Sauce</h2>
            <p className="builder-step-subtitle">Pick the sauce that sets the flavour</p>
            <div className="options-grid">
              {SAUCES.map(s => (
                <div
                  key={s.name}
                  id={`sauce-${s.name.replace(/\s/g, '-').toLowerCase()}`}
                  className={`option-card ${selections.sauce === s.name ? 'selected' : ''}`}
                  onClick={() => handleSelect('sauce', s.name)}
                >
                  <div className="option-emoji">{s.emoji}</div>
                  <div className="option-name">{s.name}</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', margin: '4px 0' }}>{s.desc}</div>
                  <div className="option-price">+₹{s.price}</div>
                </div>
              ))}
            </div>
          </>
        );
      case 2:
        return (
          <>
            <h2 className="builder-step-title">🧀 Select Your Cheese</h2>
            <p className="builder-step-subtitle">Choose the perfect cheese topping</p>
            <div className="options-grid">
              {CHEESES.map(c => (
                <div
                  key={c.name}
                  id={`cheese-${c.name.replace(/\s/g, '-').toLowerCase()}`}
                  className={`option-card ${selections.cheese === c.name ? 'selected' : ''}`}
                  onClick={() => handleSelect('cheese', c.name)}
                >
                  <div className="option-emoji">{c.emoji}</div>
                  <div className="option-name">{c.name}</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', margin: '4px 0' }}>{c.desc}</div>
                  <div className="option-price">+₹{c.price}</div>
                </div>
              ))}
            </div>
          </>
        );
      case 3:
        return (
          <>
            <h2 className="builder-step-title">🥦 Pick Your Veggies</h2>
            <p className="builder-step-subtitle">Select as many toppings as you like (optional)</p>
            <div className="options-grid">
              {VEGGIES.map(v => (
                <div
                  key={v.name}
                  id={`veggie-${v.name.replace(/\s/g, '-').toLowerCase()}`}
                  className={`option-card ${selections.veggies.includes(v.name) ? 'multi-selected' : ''}`}
                  onClick={() => toggleVeggie(v.name)}
                >
                  <div className="option-emoji">{v.emoji}</div>
                  <div className="option-name">{v.name}</div>
                  <div className="option-price">+₹{v.price}</div>
                </div>
              ))}
            </div>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <>
      <Navbar />
      <div className="page-wrapper">
        <div className="builder-container">
          <div className="page-header" style={{ textAlign: 'center' }}>
            <h1 className="page-title">🎨 Custom Pizza Builder</h1>
            <p className="page-subtitle">Create your perfect pizza in 4 easy steps</p>
          </div>

          {/* Step Indicators */}
          <div className="builder-steps">
            {STEPS.map((step, idx) => (
              <div key={step} style={{ display: 'flex', alignItems: 'center' }}>
                <div className="step-indicator">
                  <div className={`step-circle ${idx < currentStep ? 'done' : idx === currentStep ? 'active' : ''}`}>
                    {idx < currentStep ? '✓' : idx + 1}
                  </div>
                  <span className={`step-label ${idx < currentStep ? 'done' : idx === currentStep ? 'active' : ''}`}>
                    {step}
                  </span>
                </div>
                {idx < STEPS.length - 1 && (
                  <div className={`step-connector ${idx < currentStep ? 'done' : ''}`} />
                )}
              </div>
            ))}
          </div>

          {/* Pizza Preview */}
          {(selections.base || selections.sauce || selections.cheese || selections.veggies.length > 0) && (
            <div className="pizza-preview">
              <div className="preview-title">🍕 Your Pizza So Far</div>
              <div className="preview-items">
                {selections.base && <span className="preview-tag category-base">🫓 {selections.base}</span>}
                {selections.sauce && <span className="preview-tag category-sauce">🍅 {selections.sauce}</span>}
                {selections.cheese && <span className="preview-tag category-cheese">🧀 {selections.cheese}</span>}
                {selections.veggies.map(v => <span key={v} className="preview-tag category-veggie">🥦 {v}</span>)}
              </div>
              <div style={{ marginTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Estimated Price</span>
                <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary)' }}>₹{totalPrice()}</span>
              </div>
            </div>
          )}

          {/* Step Content */}
          <div className="builder-card">{renderStep()}</div>

          {/* Navigation */}
          <div className="builder-nav">
            <button
              id="builder-prev"
              className="btn btn-secondary"
              onClick={() => setCurrentStep(s => s - 1)}
              disabled={currentStep === 0}
            >
              ← Previous
            </button>

            {currentStep < 3 ? (
              <button
                id="builder-next"
                className="btn btn-primary"
                onClick={() => {
                  if (!canProceed()) { toast.error('Please make a selection to continue'); return; }
                  setCurrentStep(s => s + 1);
                }}
              >
                Next Step →
              </button>
            ) : (
              <button
                id="builder-add-to-cart"
                className="btn btn-primary btn-lg"
                onClick={handleAddToCart}
              >
                🛒 Add to Cart — ₹{totalPrice()}
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
