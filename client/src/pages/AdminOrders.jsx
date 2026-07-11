import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import AdminLayout from '../components/AdminLayout';
import { getAdminOrders, updateOrderStatus } from '../api';

const STATUS_FLOW = [
  { key: 'order_received', label: 'Order Received', emoji: '📋', color: 'var(--info)' },
  { key: 'in_kitchen', label: 'In Kitchen', emoji: '👨‍🍳', color: 'var(--warning)' },
  { key: 'sent_to_delivery', label: 'Sent to Delivery', emoji: '🛵', color: 'var(--primary)' },
  { key: 'delivered', label: 'Delivered', emoji: '🎉', color: 'var(--success)' },
];

const FILTER_STATUSES = ['all', 'order_received', 'in_kitchen', 'sent_to_delivery', 'delivered', 'cancelled'];

const FILTER_LABELS = {
  all: '📋 All',
  order_received: '📋 Received',
  in_kitchen: '👨‍🍳 In Kitchen',
  sent_to_delivery: '🛵 Delivery',
  delivered: '✅ Delivered',
  cancelled: '❌ Cancelled',
};

function StatusUpdatePanel({ order, onUpdate }) {
  const [loading, setLoading] = useState(false);
  const currentIdx = STATUS_FLOW.findIndex(s => s.key === order.status);

  const handleStatusChange = async (newStatus) => {
    setLoading(true);
    try {
      await updateOrderStatus(order._id, newStatus);
      const step = STATUS_FLOW.find(s => s.key === newStatus);
      toast.success(`✅ Status updated: ${step?.label || newStatus}`);
      onUpdate();
    } catch {
      toast.error('Failed to update status');
    } finally {
      setLoading(false);
    }
  };

  if (order.status === 'delivered') {
    return (
      <span className="status-badge status-delivered">🎉 Delivered</span>
    );
  }
  if (order.status === 'cancelled') {
    return (
      <span className="status-badge status-cancelled">❌ Cancelled</span>
    );
  }

  const nextStatus = STATUS_FLOW[currentIdx + 1];

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
      {/* Current Status */}
      <span className={`status-badge status-${order.status}`}>
        {STATUS_FLOW.find(s => s.key === order.status)?.emoji}{' '}
        {STATUS_FLOW.find(s => s.key === order.status)?.label || order.status}
      </span>

      {/* Advance Button */}
      {nextStatus && (
        <button
          id={`advance-order-${order._id}`}
          className="btn btn-primary btn-sm"
          disabled={loading}
          onClick={() => handleStatusChange(nextStatus.key)}
        >
          {loading ? '⏳ Updating...' : `→ Mark as ${nextStatus.label}`}
        </button>
      )}

      {/* Cancel Button */}
      <button
        id={`cancel-order-${order._id}`}
        className="btn btn-danger btn-sm"
        disabled={loading}
        onClick={() => handleStatusChange('cancelled')}
      >
        ✕ Cancel
      </button>
    </div>
  );
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [expandedOrder, setExpandedOrder] = useState(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAdminOrders(filter, page);
      setOrders(res.data.orders);
      setTotalPages(res.data.pages);
      setTotal(res.data.total);
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, [filter, page]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Real-time socket updates
  useEffect(() => {
    const sock = io(import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000');
    sock.emit('join_admin_room');
    sock.on('new_order', (data) => {
      toast.success(`🍕 New order from ${data.userName || 'a customer'}!`);
      fetchOrders();
    });
    sock.on('order_updated', () => fetchOrders());
    return () => sock.disconnect();
  }, [fetchOrders]);

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

  return (
    <AdminLayout title="📦 Order Management" subtitle="Receive, track and update all customer orders">

      {/* Status Pipeline */}
      <div style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)', padding: '24px 28px',
        marginBottom: 28, display: 'flex', alignItems: 'center',
        justifyContent: 'center', flexWrap: 'wrap', gap: 8,
      }}>
        {STATUS_FLOW.map((step, idx) => (
          <div key={step.key} style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: 52, height: 52, borderRadius: '50%',
                background: `${step.color}22`, border: `2px solid ${step.color}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.5rem', margin: '0 auto 8px',
              }}>
                {step.emoji}
              </div>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                {step.label}
              </div>
            </div>
            {idx < STATUS_FLOW.length - 1 && (
              <div style={{
                width: 60, height: 2, background: 'var(--border)',
                margin: '0 8px', marginBottom: 20, borderRadius: 2,
              }} />
            )}
          </div>
        ))}
      </div>

      {/* Filter Tabs */}
      <div className="category-filter" style={{ marginBottom: 24 }}>
        {FILTER_STATUSES.map(s => (
          <button
            key={s}
            id={`order-filter-${s}`}
            className={`category-btn ${filter === s ? 'active' : ''}`}
            onClick={() => { setFilter(s); setPage(1); }}
          >
            {FILTER_LABELS[s]}
          </button>
        ))}
      </div>

      {/* Order count */}
      <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 16 }}>
        Showing {orders.length} of {total} orders
      </div>

      {/* Orders */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 80 }}>
          <div className="spinner" style={{ margin: '0 auto 16px' }} />
          <p style={{ color: 'var(--text-secondary)' }}>Loading orders...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📦</div>
          <h3>No orders found</h3>
          <p>Try a different filter</p>
        </div>
      ) : (
        <>
          {orders.map(order => (
            <div key={order._id} className="order-card" style={{ marginBottom: 16 }}>
              <div className="order-header">
                <div>
                  <div className="order-id" style={{ color: 'var(--primary)' }}>
                    #{order._id.slice(-6).toUpperCase()}
                  </div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.83rem', marginTop: 4 }}>
                    👤 {order.userName || order.user?.name || 'Unknown'} · {order.userEmail || order.user?.email || ''}
                  </div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginTop: 2 }}>
                    🕐 {formatDate(order.createdAt)} · {order.items.length} item(s)
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ color: 'var(--primary)', fontWeight: 800, fontSize: '1.3rem' }}>
                    ₹{order.totalAmount}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--success)', marginTop: 2, fontWeight: 600 }}>
                    {order.paymentStatus === 'paid' ? '✅ Paid' : `⏳ ${order.paymentStatus}`}
                  </div>
                </div>
              </div>

              {/* Status Controls */}
              <div style={{
                background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-md)',
                padding: '14px 16px', margin: '12px 0',
                border: '1px solid var(--border)',
              }}>
                <div style={{
                  fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)',
                  textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 10,
                }}>
                  🔄 Update Order Status
                </div>
                <StatusUpdatePanel order={order} onUpdate={fetchOrders} />
              </div>

              {/* Toggle Details */}
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setExpandedOrder(expandedOrder === order._id ? null : order._id)}
              >
                {expandedOrder === order._id ? '▲ Hide Details' : '▼ View Order Details'}
              </button>

              {expandedOrder === order._id && (
                <div style={{ marginTop: 16 }}>
                  {/* Items List */}
                  <div style={{
                    background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-md)',
                    padding: '12px 16px', marginBottom: 12,
                    border: '1px solid rgba(51,65,85,0.5)',
                  }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 10 }}>
                      Order Items
                    </div>
                    {order.items.map((item, idx) => (
                      <div key={idx} style={{
                        display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
                        padding: '8px 0',
                        borderBottom: idx < order.items.length - 1 ? '1px solid rgba(51,65,85,0.4)' : 'none',
                        fontSize: '0.86rem',
                      }}>
                        <div>
                          <span style={{ marginRight: 6 }}>{item.type === 'custom' ? '🎨' : '🍕'}</span>
                          <strong>{item.pizzaName || 'Custom Pizza'}</strong>
                          <span style={{ color: 'var(--text-muted)', marginLeft: 6 }}>× {item.quantity}</span>
                          {item.type === 'custom' && item.customPizza && (
                            <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginTop: 3, paddingLeft: 20 }}>
                              🫓 {item.customPizza.base} · 🍅 {item.customPizza.sauce} · 🧀 {item.customPizza.cheese}
                              {item.customPizza.veggies?.length > 0 && ` · 🥦 ${item.customPizza.veggies.join(', ')}`}
                            </div>
                          )}
                        </div>
                        <span style={{ fontWeight: 700, color: 'var(--primary)' }}>₹{item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>

                  {/* Delivery Info */}
                  <div style={{
                    background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-md)',
                    padding: '12px 16px', fontSize: '0.83rem',
                    border: '1px solid rgba(51,65,85,0.5)',
                  }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: 6 }}>Delivery Info</div>
                    <div>📍 {order.deliveryAddress}</div>
                    {(order.phone || order.user?.phone) && (
                      <div style={{ marginTop: 4, color: 'var(--text-secondary)' }}>📞 {order.phone || order.user?.phone}</div>
                    )}
                  </div>

                  {/* Status History */}
                  {order.statusHistory?.length > 0 && (
                    <div style={{
                      background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-md)',
                      padding: '12px 16px', marginTop: 12,
                      border: '1px solid rgba(51,65,85,0.5)',
                    }}>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: 10 }}>
                        Status History
                      </div>
                      {order.statusHistory.map((h, idx) => (
                        <div key={idx} style={{
                          display: 'flex', alignItems: 'center', gap: 10,
                          fontSize: '0.8rem', marginBottom: 6,
                        }}>
                          <span style={{ color: 'var(--primary)', fontWeight: 700, minWidth: 8 }}>•</span>
                          <span style={{ textTransform: 'capitalize', fontWeight: 600 }}>
                            {h.status.replace(/_/g, ' ')}
                          </span>
                          <span style={{ color: 'var(--text-muted)' }}>
                            {new Date(h.timestamp).toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}
                          </span>
                          {h.note && <span style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>— {h.note}</span>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 32 }}>
              <button className="btn btn-secondary btn-sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
                ← Prev
              </button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  className={`btn btn-sm ${p === page ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setPage(p)}
                >
                  {p}
                </button>
              ))}
              <button className="btn btn-secondary btn-sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </AdminLayout>
  );
}
