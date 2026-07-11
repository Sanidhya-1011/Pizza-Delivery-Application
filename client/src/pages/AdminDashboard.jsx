import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import AdminLayout from '../components/AdminLayout';
import { getAdminOrderStats, getInventoryStats, getAdminOrders, getInventory } from '../api';

const CATEGORY_EMOJIS = { base: '🫓', sauce: '🍅', cheese: '🧀', veggie: '🥦', meat: '🥩' };
const CATEGORY_COLORS = {
  base: 'rgba(96,165,250,0.15)',
  sauce: 'rgba(248,113,113,0.15)',
  cheese: 'rgba(251,191,36,0.15)',
  veggie: 'rgba(74,222,128,0.15)',
  meat: 'rgba(255,107,53,0.15)',
};
const CATEGORY_TEXT = {
  base: 'var(--info)',
  sauce: 'var(--error)',
  cheese: 'var(--warning)',
  veggie: 'var(--success)',
  meat: 'var(--primary)',
};

function StockBar({ current, threshold, max }) {
  const pct = Math.min(100, (current / Math.max(max, 1)) * 100);
  const isLow = current < threshold;
  return (
    <div style={{ width: '100%', background: 'rgba(255,255,255,0.06)', borderRadius: 4, height: 6, marginTop: 6 }}>
      <div style={{
        width: `${pct}%`, height: '100%', borderRadius: 4,
        background: isLow ? 'var(--error)' : 'var(--success)',
        transition: 'width 0.5s ease',
      }} />
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [invStats, setInvStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [inventoryItems, setInventoryItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      const [orderStatsRes, invStatsRes, ordersRes, invRes] = await Promise.all([
        getAdminOrderStats(),
        getInventoryStats(),
        getAdminOrders('all', 1),
        getInventory(''),
      ]);
      setStats(orderStatsRes.data.stats);
      setInvStats(invStatsRes.data);
      setRecentOrders(ordersRes.data.orders.slice(0, 6));
      setInventoryItems(invRes.data.items);
    } catch {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();

    const sock = io(import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000');
    sock.emit('join_admin_room');
    sock.on('new_order', (data) => {
      toast.success(`🍕 New order from ${data.userName}! ₹${data.totalAmount}`);
      loadDashboard();
    });
    sock.on('order_updated', () => loadDashboard());
    return () => sock.disconnect();
  }, [loadDashboard]);

  // Group inventory by category
  const invByCategory = inventoryItems.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});

  const lowStockItems = inventoryItems.filter(i => i.stock < i.threshold);

  if (loading) {
    return (
      <AdminLayout title="📊 Admin Dashboard" subtitle="Overview of your pizza business">
        <div className="loading-screen" style={{ minHeight: 400 }}><div className="spinner" /></div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="📊 Admin Dashboard" subtitle="Overview of your pizza business">

      {/* KPI Stats */}
      <div className="stats-grid" style={{ marginBottom: 32 }}>
        {[
          { icon: '📋', value: stats?.totalOrders || 0, label: 'Total Orders' },
          { icon: '⏳', value: stats?.pendingOrders || 0, label: 'Active Orders', highlight: stats?.pendingOrders > 0 },
          { icon: '✅', value: stats?.deliveredOrders || 0, label: 'Delivered' },
          { icon: '💰', value: `₹${(stats?.totalRevenue || 0).toLocaleString('en-IN')}`, label: 'Total Revenue' },
          { icon: '⚠️', value: invStats?.totalLowStock || 0, label: 'Low Stock Items', error: invStats?.totalLowStock > 0 },
        ].map(card => (
          <div key={card.label} className="stat-card" style={{
            borderColor: card.error ? 'rgba(248,113,113,0.4)' : card.highlight ? 'rgba(251,191,36,0.3)' : '',
          }}>
            <div className="stat-icon">{card.icon}</div>
            <div className="stat-value" style={{ color: card.error ? 'var(--error)' : '' }}>{card.value}</div>
            <div className="stat-label">{card.label}</div>
          </div>
        ))}
      </div>

      {/* Low Stock Alert Banner */}
      {lowStockItems.length > 0 && (
        <div style={{
          background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.3)',
          borderRadius: 'var(--radius-lg)', padding: '16px 20px', marginBottom: 32,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: '1.5rem' }}>⚠️</span>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--error)' }}>
                {lowStockItems.length} inventory item{lowStockItems.length > 1 ? 's' : ''} below threshold!
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                {lowStockItems.slice(0, 3).map(i => i.name).join(', ')}
                {lowStockItems.length > 3 && ` +${lowStockItems.length - 3} more`}
              </div>
            </div>
          </div>
          <Link to="/admin/inventory" className="btn btn-danger btn-sm">Restock Now →</Link>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 32 }}>

        {/* Recent Orders */}
        <div className="table-container" style={{ gridColumn: '1 / -1' }}>
          <div className="table-header">
            <span className="table-title">📋 Recent Orders</span>
            <Link to="/admin/orders" className="btn btn-secondary btn-sm">View All →</Link>
          </div>
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No orders yet</td></tr>
              ) : recentOrders.map(order => (
                <tr key={order._id}>
                  <td style={{ fontWeight: 700, fontFamily: 'monospace', color: 'var(--primary)' }}>
                    #{order._id.slice(-6).toUpperCase()}
                  </td>
                  <td>{order.userName || order.user?.name || 'N/A'}</td>
                  <td>{order.items.length} item(s)</td>
                  <td style={{ fontWeight: 700 }}>₹{order.totalAmount}</td>
                  <td>
                    <span className={`status-badge status-${order.status}`}>
                      {order.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                    {new Date(order.createdAt).toLocaleDateString('en-IN')}
                  </td>
                  <td>
                    <Link to="/admin/orders" className="btn btn-secondary btn-sm">Manage</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inventory Overview by Category */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>🏭 Inventory Overview</h2>
          <Link to="/admin/inventory" className="btn btn-secondary btn-sm">Manage Inventory →</Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
          {Object.entries(invByCategory).map(([cat, items]) => {
            const totalStock = items.reduce((s, i) => s + i.stock, 0);
            const lowCount = items.filter(i => i.stock < i.threshold).length;
            return (
              <div key={cat} style={{
                background: CATEGORY_COLORS[cat] || 'var(--bg-card)',
                border: `1px solid ${lowCount > 0 ? 'rgba(248,113,113,0.4)' : 'var(--border)'}`,
                borderRadius: 'var(--radius-lg)', padding: 20,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: '1.4rem' }}>{CATEGORY_EMOJIS[cat]}</span>
                    <span style={{ fontWeight: 700, fontSize: '0.95rem', textTransform: 'capitalize' }}>{cat}</span>
                  </div>
                  {lowCount > 0 && (
                    <span style={{
                      background: 'rgba(248,113,113,0.15)', color: 'var(--error)',
                      border: '1px solid rgba(248,113,113,0.3)',
                      borderRadius: 'var(--radius-full)', padding: '2px 10px', fontSize: '0.72rem', fontWeight: 700,
                    }}>
                      ⚠️ {lowCount} low
                    </span>
                  )}
                </div>
                <div style={{ space: 8 }}>
                  {items.map(item => (
                    <div key={item._id} style={{ marginBottom: 10 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                        <span style={{ color: item.stock < item.threshold ? 'var(--error)' : 'var(--text-primary)', fontWeight: 500 }}>
                          {item.name}
                        </span>
                        <span style={{
                          color: item.stock < item.threshold ? 'var(--error)' : 'var(--success)',
                          fontWeight: 700,
                        }}>
                          {item.stock} {item.unit}
                          {item.stock < item.threshold && ' ⚠️'}
                        </span>
                      </div>
                      <StockBar current={item.stock} threshold={item.threshold} max={Math.max(...items.map(i => i.stock), 1)} />
                    </div>
                  ))}
                </div>
                <div style={{
                  marginTop: 12, paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.08)',
                  fontSize: '0.78rem', color: 'var(--text-muted)',
                  display: 'flex', justifyContent: 'space-between',
                }}>
                  <span>{items.length} items</span>
                  <span style={{ color: CATEGORY_TEXT[cat], fontWeight: 600 }}>Total: {totalStock} {items[0]?.unit}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <Link to="/admin/orders" className="btn btn-primary">📦 Manage Orders</Link>
        <Link to="/admin/inventory" className="btn btn-secondary">🏭 Manage Inventory</Link>
      </div>
    </AdminLayout>
  );
}
