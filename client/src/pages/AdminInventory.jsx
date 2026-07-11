import { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import AdminLayout from '../components/AdminLayout';
import { getInventory, updateInventoryItem, createInventoryItem, deleteInventoryItem } from '../api';

const CATEGORIES = ['all', 'base', 'sauce', 'cheese', 'veggie', 'meat'];
const CATEGORY_EMOJIS = { base: '🫓', sauce: '🍅', cheese: '🧀', veggie: '🥦', meat: '🥩' };
const CATEGORY_COLORS = {
  base: { bg: 'rgba(96,165,250,0.08)', border: 'rgba(96,165,250,0.25)', text: 'var(--info)' },
  sauce: { bg: 'rgba(248,113,113,0.08)', border: 'rgba(248,113,113,0.25)', text: 'var(--error)' },
  cheese: { bg: 'rgba(251,191,36,0.08)', border: 'rgba(251,191,36,0.25)', text: 'var(--warning)' },
  veggie: { bg: 'rgba(74,222,128,0.08)', border: 'rgba(74,222,128,0.25)', text: 'var(--success)' },
  meat: { bg: 'rgba(255,107,53,0.08)', border: 'rgba(255,107,53,0.25)', text: 'var(--primary)' },
};

function StockProgressBar({ stock, threshold }) {
  const ratio = Math.min(1, stock / Math.max(threshold * 2, 1));
  const pct = Math.round(ratio * 100);
  const isLow = stock < threshold;
  const isCritical = stock < threshold * 0.5;

  return (
    <div style={{ marginTop: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 4 }}>
        <span>{stock} units remaining</span>
        <span>Threshold: {threshold}</span>
      </div>
      <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: 6, height: 8, overflow: 'hidden' }}>
        <div style={{
          width: `${pct}%`, height: '100%', borderRadius: 6,
          background: isCritical ? 'var(--error)' : isLow ? 'var(--warning)' : 'var(--success)',
          transition: 'width 0.6s ease',
        }} />
      </div>
    </div>
  );
}

function EditModal({ item, onClose, onSave }) {
  const [form, setForm] = useState({
    stock: item.stock,
    threshold: item.threshold,
    price: item.price,
    isAvailable: item.isAvailable,
  });
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (form.stock < 0 || form.threshold < 0) {
      toast.error('Stock and threshold must be non-negative');
      return;
    }
    setLoading(true);
    try {
      await updateInventoryItem(item._id, form);
      toast.success(`✅ ${item.name} updated!`);
      onSave();
      onClose();
    } catch {
      toast.error('Failed to update item');
    } finally {
      setLoading(false);
    }
  };

  const colors = CATEGORY_COLORS[item.category] || {};

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 'var(--radius-md)',
            background: colors.bg, border: `1px solid ${colors.border}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', flexShrink: 0,
          }}>
            {CATEGORY_EMOJIS[item.category]}
          </div>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0 }}>{item.name}</h3>
            <span style={{
              fontSize: '0.72rem', textTransform: 'capitalize', fontWeight: 700,
              color: colors.text, background: colors.bg, padding: '2px 8px',
              borderRadius: 'var(--radius-full)', border: `1px solid ${colors.border}`,
            }}>{item.category}</span>
          </div>
        </div>

        {/* Current Stock Visual */}
        <div style={{
          background: form.stock < form.threshold ? 'rgba(248,113,113,0.08)' : 'rgba(74,222,128,0.08)',
          border: `1px solid ${form.stock < form.threshold ? 'rgba(248,113,113,0.3)' : 'rgba(74,222,128,0.3)'}`,
          borderRadius: 'var(--radius-md)', padding: '12px 16px', marginBottom: 20,
        }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 4 }}>Current Status</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{
              fontWeight: 800, fontSize: '1.4rem',
              color: form.stock < form.threshold ? 'var(--error)' : 'var(--success)',
            }}>
              {form.stock} {item.unit}
            </span>
            <span style={{
              padding: '4px 12px', borderRadius: 'var(--radius-full)', fontWeight: 700, fontSize: '0.78rem',
              background: form.stock < form.threshold ? 'rgba(248,113,113,0.15)' : 'rgba(74,222,128,0.15)',
              color: form.stock < form.threshold ? 'var(--error)' : 'var(--success)',
            }}>
              {form.stock < form.threshold ? '⚠️ Low Stock' : '✅ In Stock'}
            </span>
          </div>
          <StockProgressBar stock={form.stock} threshold={form.threshold} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div className="form-group">
            <label className="form-label">Stock ({item.unit})</label>
            <input
              id={`edit-stock-${item._id}`}
              type="number" min="0" className="form-input"
              value={form.stock}
              onChange={e => setForm({ ...form, stock: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Threshold (Alert Below)</label>
            <input
              id={`edit-threshold-${item._id}`}
              type="number" min="0" className="form-input"
              value={form.threshold}
              onChange={e => setForm({ ...form, threshold: Number(e.target.value) })}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Price per unit (₹)</label>
          <input
            id={`edit-price-${item._id}`}
            type="number" min="0" className="form-input"
            value={form.price}
            onChange={e => setForm({ ...form, price: Number(e.target.value) })}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
          <input
            type="checkbox" id={`avail-${item._id}`}
            checked={form.isAvailable}
            onChange={e => setForm({ ...form, isAvailable: e.target.checked })}
            style={{ width: 18, height: 18, accentColor: 'var(--primary)', cursor: 'pointer' }}
          />
          <label htmlFor={`avail-${item._id}`} style={{ fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer' }}>
            Available for orders
          </label>
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
          <button
            id={`save-inv-${item._id}`}
            className="btn btn-primary" onClick={handleSave} disabled={loading} style={{ flex: 1 }}>
            {loading ? '⏳ Saving...' : '💾 Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}

function AddItemModal({ onClose, onSave }) {
  const [form, setForm] = useState({
    name: '', category: 'base', stock: 50, threshold: 20, price: 0, unit: 'units',
  });
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!form.name.trim()) { toast.error('Item name is required'); return; }
    setLoading(true);
    try {
      await createInventoryItem(form);
      toast.success(`✅ ${form.name} added to inventory!`);
      onSave();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add item');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h3 className="modal-title">➕ Add Inventory Item</h3>
        <div className="form-group">
          <label className="form-label">Item Name *</label>
          <input
            id="add-inv-name"
            type="text" className="form-input" placeholder="e.g. Sriracha Sauce"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
          />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div className="form-group">
            <label className="form-label">Category *</label>
            <select
              id="add-inv-category"
              className="form-input" value={form.category}
              onChange={e => setForm({ ...form, category: e.target.value })}
              style={{ background: 'var(--bg-input)', color: 'var(--text-primary)' }}
            >
              {['base', 'sauce', 'cheese', 'veggie', 'meat'].map(c => (
                <option key={c} value={c}>{CATEGORY_EMOJIS[c]} {c.charAt(0).toUpperCase() + c.slice(1)}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Unit</label>
            <input
              id="add-inv-unit"
              type="text" className="form-input" placeholder="units / kg / portions"
              value={form.unit}
              onChange={e => setForm({ ...form, unit: e.target.value })}
            />
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
          <div className="form-group">
            <label className="form-label">Stock</label>
            <input id="add-inv-stock" type="number" min="0" className="form-input"
              value={form.stock} onChange={e => setForm({ ...form, stock: Number(e.target.value) })} />
          </div>
          <div className="form-group">
            <label className="form-label">Threshold</label>
            <input id="add-inv-threshold" type="number" min="0" className="form-input"
              value={form.threshold} onChange={e => setForm({ ...form, threshold: Number(e.target.value) })} />
          </div>
          <div className="form-group">
            <label className="form-label">Price (₹)</label>
            <input id="add-inv-price" type="number" min="0" className="form-input"
              value={form.price} onChange={e => setForm({ ...form, price: Number(e.target.value) })} />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
          <button id="add-inv-submit" className="btn btn-primary" onClick={handleSave} disabled={loading} style={{ flex: 1 }}>
            {loading ? '⏳ Adding...' : '➕ Add Item'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminInventory() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const [editingItem, setEditingItem] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'cards'

  const fetchInventory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getInventory(activeCategory === 'all' ? '' : activeCategory);
      setItems(res.data.items);
    } catch {
      toast.error('Failed to load inventory');
    } finally {
      setLoading(false);
    }
  }, [activeCategory]);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}" from inventory?`)) return;
    try {
      await deleteInventoryItem(id);
      toast.success(`🗑️ ${name} deleted`);
      fetchInventory();
    } catch {
      toast.error('Failed to delete item');
    }
  };

  const lowStockItems = items.filter(i => i.stock < i.threshold);
  const totalStock = items.reduce((s, i) => s + i.stock, 0);

  // Group by category for card view
  const byCategory = items.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});

  return (
    <AdminLayout title="🏭 Inventory Management" subtitle="Track and restock all pizza ingredients">
      {editingItem && <EditModal item={editingItem} onClose={() => setEditingItem(null)} onSave={fetchInventory} />}
      {showAddModal && <AddItemModal onClose={() => setShowAddModal(false)} onSave={fetchInventory} />}

      {/* Summary Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 16, marginBottom: 28 }}>
        {[
          { label: 'Total Items', value: items.length, icon: '📦', color: 'var(--info)' },
          { label: 'Total Stock', value: totalStock, icon: '📊', color: 'var(--success)' },
          { label: 'Low Stock', value: lowStockItems.length, icon: '⚠️', color: lowStockItems.length > 0 ? 'var(--error)' : 'var(--success)' },
          { label: 'Categories', value: Object.keys(byCategory).length, icon: '🏷️', color: 'var(--primary)' },
        ].map(s => (
          <div key={s.label} style={{
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', padding: '16px',
            transition: 'var(--transition)',
          }}>
            <div style={{ fontSize: '1.6rem', marginBottom: 8 }}>{s.icon}</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Low Stock Alert */}
      {lowStockItems.length > 0 && (
        <div style={{
          background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.3)',
          borderRadius: 'var(--radius-lg)', padding: '16px 20px', marginBottom: 24,
        }}>
          <div style={{ fontWeight: 700, color: 'var(--error)', marginBottom: 8 }}>
            ⚠️ {lowStockItems.length} item(s) need restocking:
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {lowStockItems.map(item => (
              <button
                key={item._id}
                onClick={() => setEditingItem(item)}
                style={{
                  background: 'rgba(248,113,113,0.12)', border: '1px solid rgba(248,113,113,0.3)',
                  borderRadius: 'var(--radius-full)', padding: '4px 12px',
                  fontSize: '0.78rem', color: 'var(--error)', fontWeight: 600,
                  cursor: 'pointer', transition: 'var(--transition)',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(248,113,113,0.25)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(248,113,113,0.12)'}
              >
                {CATEGORY_EMOJIS[item.category]} {item.name} ({item.stock} left)
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Controls: filter + view toggle + add */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div className="category-filter" style={{ marginBottom: 0 }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              id={`inv-filter-${cat}`}
              className={`category-btn ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat === 'all' ? '🏭 All' : `${CATEGORY_EMOJIS[cat]} ${cat.charAt(0).toUpperCase() + cat.slice(1)}`}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className={`btn btn-sm ${viewMode === 'cards' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setViewMode('cards')}
            title="Card view"
          >⊞</button>
          <button
            className={`btn btn-sm ${viewMode === 'table' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setViewMode('table')}
            title="Table view"
          >☰</button>
          <button
            id="add-inventory-btn"
            className="btn btn-primary btn-sm"
            onClick={() => setShowAddModal(true)}
          >
            ➕ Add Item
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 80 }}>
          <div className="spinner" style={{ margin: '0 auto 16px' }} />
          <p style={{ color: 'var(--text-secondary)' }}>Loading inventory...</p>
        </div>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📦</div>
          <h3>No items found</h3>
          <p>Try a different category or add new items</p>
        </div>
      ) : viewMode === 'cards' ? (
        /* CARD VIEW — grouped by category */
        <div>
          {Object.entries(byCategory).map(([cat, catItems]) => {
            const colors = CATEGORY_COLORS[cat] || {};
            return (
              <div key={cat} style={{ marginBottom: 32 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                  <span style={{ fontSize: '1.4rem' }}>{CATEGORY_EMOJIS[cat]}</span>
                  <h3 style={{
                    fontSize: '1rem', fontWeight: 800, textTransform: 'capitalize',
                    color: colors.text || 'var(--text-primary)',
                  }}>{cat}</h3>
                  <span style={{
                    background: colors.bg, border: `1px solid ${colors.border}`,
                    borderRadius: 'var(--radius-full)', padding: '2px 10px',
                    fontSize: '0.72rem', color: colors.text, fontWeight: 700,
                  }}>{catItems.length} items</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
                  {catItems.map(item => {
                    const isLow = item.stock < item.threshold;
                    return (
                      <div key={item._id} style={{
                        background: isLow ? 'rgba(248,113,113,0.06)' : 'var(--bg-card)',
                        border: `1px solid ${isLow ? 'rgba(248,113,113,0.3)' : 'var(--border)'}`,
                        borderRadius: 'var(--radius-lg)', padding: '18px',
                        transition: 'var(--transition)',
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                          <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{item.name}</div>
                          {isLow && <span style={{ fontSize: '0.9rem' }}>⚠️</span>}
                        </div>
                        <div style={{
                          fontSize: '1.8rem', fontWeight: 800,
                          color: isLow ? 'var(--error)' : 'var(--success)',
                          marginBottom: 4,
                        }}>
                          {item.stock}
                          <span style={{ fontSize: '0.75rem', fontWeight: 400, color: 'var(--text-muted)', marginLeft: 4 }}>
                            {item.unit}
                          </span>
                        </div>
                        <StockProgressBar stock={item.stock} threshold={item.threshold} />
                        <div style={{ display: 'flex', gap: 6, marginTop: 12 }}>
                          <button
                            id={`card-edit-${item._id}`}
                            className="btn btn-secondary btn-sm"
                            style={{ flex: 1 }}
                            onClick={() => setEditingItem(item)}
                          >
                            ✏️ Edit
                          </button>
                          <button
                            id={`card-delete-${item._id}`}
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(item._id, item.name)}
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE VIEW */
        <div className="table-container">
          <div className="table-header">
            <span className="table-title">
              Inventory Items ({items.length})
              {lowStockItems.length > 0 && (
                <span style={{ color: 'var(--error)', marginLeft: 8, fontSize: '0.82rem' }}>
                  · {lowStockItems.length} low stock
                </span>
              )}
            </span>
          </div>
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Category</th>
                <th>Stock</th>
                <th>Threshold</th>
                <th>Status</th>
                <th>Price</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map(item => {
                const isLow = item.stock < item.threshold;
                const colors = CATEGORY_COLORS[item.category] || {};
                return (
                  <tr key={item._id} style={{ background: isLow ? 'rgba(248,113,113,0.04)' : '' }}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{
                          background: colors.bg, border: `1px solid ${colors.border}`,
                          borderRadius: 8, padding: '4px 8px', fontSize: '1rem',
                        }}>
                          {CATEGORY_EMOJIS[item.category]}
                        </span>
                        <span style={{ fontWeight: 600 }}>{item.name}</span>
                      </div>
                    </td>
                    <td>
                      <span style={{
                        background: colors.bg, border: `1px solid ${colors.border}`,
                        borderRadius: 'var(--radius-full)', padding: '3px 10px',
                        fontSize: '0.75rem', color: colors.text, fontWeight: 700,
                        textTransform: 'capitalize',
                      }}>
                        {item.category}
                      </span>
                    </td>
                    <td>
                      <span style={{
                        fontWeight: 800, fontSize: '1rem',
                        color: isLow ? 'var(--error)' : 'var(--success)',
                      }}>
                        {item.stock} {item.unit}
                      </span>
                      {isLow && <span style={{ marginLeft: 4 }}>⚠️</span>}
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{item.threshold} {item.unit}</td>
                    <td>
                      <span className={`status-badge ${item.isAvailable ? 'status-delivered' : 'status-cancelled'}`}>
                        {item.isAvailable ? '✅ Active' : '❌ Off'}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600 }}>₹{item.price}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          id={`edit-inv-${item._id}`}
                          className="btn btn-secondary btn-sm"
                          onClick={() => setEditingItem(item)}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          id={`delete-inv-${item._id}`}
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(item._id, item.name)}
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
}
