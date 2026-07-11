import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createRazorpayOrder, verifyPayment, testPaymentSuccess } from '../api';

export default function Checkout() {
  const { cartItems, cartTotal, updateQuantity, removeFromCart, clearCart } = useCart();
  const { user } = useAuth();
  const [deliveryAddress, setDeliveryAddress] = useState(user?.address || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const GST = Math.round(cartTotal * 0.05);
  const deliveryFee = cartTotal > 500 ? 0 : 49;
  const grandTotal = cartTotal + GST + deliveryFee;

  const buildOrderData = () => ({
    items: cartItems.map(item => ({
      type: item.type,
      pizza: item.type === 'preset' ? item.pizzaId : undefined,
      pizzaName: item.pizzaName,
      customPizza: item.type === 'custom' ? item.customPizza : undefined,
      quantity: item.quantity,
      price: item.price,
    })),
    totalAmount: grandTotal,
    deliveryAddress: deliveryAddress || 'Not provided',
    phone: phone || user?.phone,
  });

  const handleRazorpayPayment = async () => {
    if (!deliveryAddress.trim()) { toast.error('Please enter delivery address'); return; }
    if (cartItems.length === 0) { toast.error('Your cart is empty'); return; }
    setLoading(true);

    try {
      // Create Razorpay order
      const { data } = await createRazorpayOrder(grandTotal);

      const options = {
        key: data.key,
        amount: data.order.amount,
        currency: 'INR',
        name: 'PizzaHub',
        description: `Order of ${cartItems.length} item(s)`,
        image: '🍕',
        order_id: data.order.id,
        prefill: {
          name: user.name,
          email: user.email,
          contact: phone || user.phone || '',
        },
        theme: { color: '#ff6b35' },
        handler: async (response) => {
          try {
            const res = await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderData: buildOrderData(),
            });
            clearCart();
            toast.success('🎉 Order placed successfully!');
            navigate('/my-orders');
          } catch (err) {
            toast.error('Payment verification failed');
          }
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
            toast.error('Payment cancelled');
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
      setLoading(false);
    } catch (err) {
      console.error(err);
      toast.error('Failed to initiate payment');
      setLoading(false);
    }
  };

  const handleTestPayment = async () => {
    if (!deliveryAddress.trim()) { toast.error('Please enter delivery address'); return; }
    if (cartItems.length === 0) { toast.error('Your cart is empty'); return; }
    setLoading(true);
    try {
      await testPaymentSuccess(buildOrderData());
      clearCart();
      toast.success('🎉 Test order placed successfully!');
      navigate('/my-orders');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <>
        <Navbar />
        <div className="page-wrapper">
          <div className="container">
            <div className="empty-state" style={{ paddingTop: 100 }}>
              <div className="empty-state-icon">🛒</div>
              <h3>Your cart is empty</h3>
              <p>Add some delicious pizzas first!</p>
              <a href="/dashboard" className="btn btn-primary" style={{ marginTop: 20, display: 'inline-flex' }}>Browse Menu</a>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {/* Load Razorpay script */}
      <script src="https://checkout.razorpay.com/v1/checkout.js" async />
      <Navbar />
      <div className="page-wrapper">
        <div className="container">
          <div className="page-header">
            <h1 className="page-title">🛒 Checkout</h1>
            <p className="page-subtitle">Review your order and complete payment</p>
          </div>

          <div className="checkout-layout">
            {/* Cart Items */}
            <div>
              <h3 style={{ marginBottom: 20, fontSize: '1.1rem', fontWeight: 700 }}>Order Items ({cartItems.length})</h3>

              {cartItems.map(item => (
                <div key={item.cartId} className="cart-item">
                  <div className="cart-item-emoji">{item.emoji}</div>
                  <div className="cart-item-info">
                    <div className="cart-item-name">{item.pizzaName}</div>
                    {item.type === 'custom' && (
                      <div className="cart-item-desc">
                        {item.customPizza.base} • {item.customPizza.sauce} • {item.customPizza.cheese}
                        {item.customPizza.veggies?.length > 0 && ` • ${item.customPizza.veggies.join(', ')}`}
                      </div>
                    )}
                    <div style={{ color: 'var(--primary)', fontWeight: 700, marginTop: 4 }}>₹{item.price}</div>
                  </div>
                  <div className="qty-controls">
                    <button className="qty-btn" onClick={() => updateQuantity(item.cartId, item.quantity - 1)}>−</button>
                    <span style={{ fontWeight: 700, minWidth: 24, textAlign: 'center' }}>{item.quantity}</span>
                    <button className="qty-btn" onClick={() => updateQuantity(item.cartId, item.quantity + 1)}>+</button>
                  </div>
                  <div style={{ textAlign: 'right', minWidth: 80 }}>
                    <div style={{ fontWeight: 800, fontSize: '1rem' }}>₹{item.price * item.quantity}</div>
                    <button
                      className="btn btn-danger btn-sm"
                      style={{ marginTop: 6 }}
                      onClick={() => removeFromCart(item.cartId)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}

              {/* Delivery Details */}
              <div style={{ marginTop: 32 }}>
                <h3 style={{ marginBottom: 16, fontSize: '1.1rem', fontWeight: 700 }}>📍 Delivery Details</h3>
                <div className="form-group">
                  <label className="form-label">Delivery Address *</label>
                  <input
                    id="checkout-address"
                    type="text"
                    className="form-input"
                    placeholder="Enter your full delivery address"
                    value={deliveryAddress}
                    onChange={e => setDeliveryAddress(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    className="form-input"
                    placeholder="9876543210"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div>
              <div className="order-summary">
                <h3 style={{ marginBottom: 20, fontSize: '1.2rem', fontWeight: 800 }}>Order Summary</h3>

                {cartItems.map(item => (
                  <div key={item.cartId} className="summary-row">
                    <span>{item.pizzaName} × {item.quantity}</span>
                    <span>₹{item.price * item.quantity}</span>
                  </div>
                ))}

                <div className="summary-row">
                  <span>Subtotal</span>
                  <span>₹{cartTotal}</span>
                </div>
                <div className="summary-row">
                  <span>GST (5%)</span>
                  <span>₹{GST}</span>
                </div>
                <div className="summary-row">
                  <span>Delivery Fee</span>
                  <span style={{ color: deliveryFee === 0 ? 'var(--success)' : '' }}>
                    {deliveryFee === 0 ? 'FREE 🎉' : `₹${deliveryFee}`}
                  </span>
                </div>
                {deliveryFee > 0 && (
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: -8, marginBottom: 8 }}>
                    Free delivery on orders above ₹500
                  </div>
                )}
                <div className="summary-row total">
                  <span>Total</span>
                  <span>₹{grandTotal}</span>
                </div>

                <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <button
                    id="pay-razorpay"
                    className="btn btn-primary btn-full btn-lg"
                    onClick={handleRazorpayPayment}
                    disabled={loading}
                  >
                    {loading ? '⏳ Processing...' : `💳 Pay ₹${grandTotal} with Razorpay`}
                  </button>

                  <div className="auth-divider">or test mode</div>

                  <button
                    id="pay-test"
                    className="btn btn-success btn-full"
                    onClick={handleTestPayment}
                    disabled={loading}
                  >
                    {loading ? '⏳ Processing...' : '✅ Test — Click Success'}
                  </button>
                </div>

                <div style={{
                  background: 'rgba(74,222,128,0.08)',
                  border: '1px solid rgba(74,222,128,0.2)',
                  borderRadius: 'var(--radius-md)',
                  padding: 12,
                  marginTop: 16,
                  fontSize: '0.78rem',
                  color: 'var(--text-secondary)',
                  textAlign: 'center',
                }}>
                  🔒 Secured by Razorpay · 100% Safe Payment
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
