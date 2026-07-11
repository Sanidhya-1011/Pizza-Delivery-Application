import { useEffect, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import { getMyOrders } from '../api';

const STATUS_FLOW = [
  { key: 'order_received', label: 'Order Received', emoji: '📋', desc: 'We got your order!' },
  { key: 'in_kitchen', label: 'In Kitchen', emoji: '👨‍🍳', desc: 'Being prepared...' },
  { key: 'sent_to_delivery', label: 'Out for Delivery', emoji: '🛵', desc: 'On the way!' },
  { key: 'delivered', label: 'Delivered', emoji: '🎉', desc: 'Enjoy your pizza!' },
];

const getStatusIndex = (status) => STATUS_FLOW.findIndex(s => s.key === status);

function StatusTracker({ status }) {
  const currentIdx = getStatusIndex(status);
  if (currentIdx === -1) return <span className={`status-badge status-${status}`}>{status}</span>;

  return (
    <div className="status-tracker" style={{ justifyContent: 'flex-start', padding: '16px 0', flexWrap: 'nowrap' }}>
      {STATUS_FLOW.map((step, idx) => (
        <div key={step.key} style={{ display: 'flex', alignItems: 'center' }}>
          <div className="status-step">
            <div className={`status-dot ${idx < currentIdx ? 'done' : idx === currentIdx ? 'current' : ''}`}>
              {step.emoji}
            </div>
            <span className={`status-label ${idx < currentIdx ? 'done' : idx === currentIdx ? 'current' : ''}`}>
              {step.label}
            </span>
          </div>
          {idx < STATUS_FLOW.length - 1 && (
            <div className={`status-line ${idx < currentIdx ? 'done' : ''}`} style={{ marginBottom: 20 }} />
          )}
        </div>
      ))}
    </div>
  );
}

export default function UserOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState(null);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await getMyOrders();
      setOrders(res.data.orders);
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();

    // Socket.io for real-time status updates (Task 10)
    const sock = io(import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000');
    setSocket(sock);

    sock.on('order_status_update', ({ orderId, status, statusHistory }) => {
      setOrders(prev => prev.map(o =>
        o._id === orderId ? { ...o, status, statusHistory } : o
      ));
      const step = STATUS_FLOW.find(s => s.key === status);
      if (step) toast.success(`Order Update: ${step.label} ${step.emoji}`);
    });

    return () => sock.disconnect();
  }, [fetchOrders]);

  // Join socket rooms for all orders
  useEffect(() => {
    if (socket && orders.length > 0) {
      orders.forEach(order => {
        socket.emit('join_order_room', order._id);
      });
    }
  }, [socket, orders]);

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });

  return (
    <>
      <Navbar />
      <div className="page-wrapper">
        <div className="container">
          <div className="page-header">
            <h1 className="page-title">📦 My Orders</h1>
            <p className="page-subtitle">Track your pizza orders in real-time</p>
          </div>

          {loading ? (
            <div className="empty-state">
              <div className="spinner" style={{ margin: '0 auto 16px' }} />
              <p>Loading your orders...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📦</div>
              <h3>No orders yet</h3>
              <p>Start by ordering some delicious pizzas!</p>
              <a href="/dashboard" className="btn btn-primary" style={{ marginTop: 20, display: 'inline-flex' }}>Browse Menu</a>
            </div>
          ) : (
            <div>
              {orders.map(order => (
                <div key={order._id} className="order-card">
                  <div className="order-header">
                    <div>
                      <div className="order-id">
                        Order #{order._id.slice(-6).toUpperCase()}
                      </div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginTop: 4 }}>
                        {formatDate(order.createdAt)} · {order.items.length} item(s)
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span className={`status-badge status-${order.status}`}>
                        {STATUS_FLOW.find(s => s.key === order.status)?.emoji || ''}{' '}
                        {STATUS_FLOW.find(s => s.key === order.status)?.label || order.status}
                      </span>
                      <div style={{ color: 'var(--primary)', fontWeight: 800, fontSize: '1.1rem', marginTop: 6 }}>
                        ₹{order.totalAmount}
                      </div>
                    </div>
                  </div>

                  {/* Status Tracker */}
                  {order.status !== 'cancelled' && <StatusTracker status={order.status} />}

                  {/* Items */}
                  <div style={{ marginTop: 8 }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      Items
                    </div>
                    {order.items.map((item, idx) => (
                      <div key={idx} style={{
                        display: 'flex', justifyContent: 'space-between', padding: '6px 0',
                        borderBottom: idx < order.items.length - 1 ? '1px solid rgba(51,65,85,0.4)' : 'none',
                        fontSize: '0.88rem',
                      }}>
                        <span>
                          {item.type === 'custom' ? '🎨 ' : '🍕 '}
                          {item.pizzaName || 'Custom Pizza'} × {item.quantity}
                          {item.type === 'custom' && item.customPizza && (
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginLeft: 8 }}>
                              ({item.customPizza.base})
                            </span>
                          )}
                        </span>
                        <span style={{ fontWeight: 600 }}>₹{item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>

                  {/* Delivery */}
                  <div style={{ marginTop: 16, padding: '12px 16px', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-md)', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    📍 {order.deliveryAddress}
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
