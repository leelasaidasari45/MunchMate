import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, Users, Check, AlertCircle } from 'lucide-react';
import { useRestaurant } from '../../components/restaurant/DashboardLayout';
import {
  getTablesByRestaurant,
  addTable,
  updateTable,
  deleteTable,
} from '../../services/api';
import Loader from '../../components/Loader';

const TableManagement = () => {
  const { restaurant } = useRestaurant();

  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTable, setEditingTable] = useState(null);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  // Form Fields
  const [tableNumber, setTableNumber] = useState('');
  const [capacity, setCapacity] = useState(4);

  const fetchTables = async () => {
    if (!restaurant?._id) return;
    try {
      setLoading(true);
      const { data } = await getTablesByRestaurant(restaurant._id);
      setTables(data.tables || (Array.isArray(data) ? data : []));
    } catch (err) {
      console.error('Failed to load tables:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, [restaurant?._id]);

  const openAddModal = () => {
    setEditingTable(null);
    setTableNumber('');
    setCapacity(4);
    setModalError('');
    setModalOpen(true);
  };

  const openEditModal = (t) => {
    setEditingTable(t);
    setTableNumber(t.tableNumber);
    setCapacity(t.capacity);
    setModalError('');
    setModalOpen(true);
  };

  const handleSaveTable = async (e) => {
    e.preventDefault();
    if (!tableNumber.trim() || !capacity) {
      return setModalError('Table number and capacity are required.');
    }

    try {
      setSaving(true);
      setModalError('');

      if (editingTable) {
        await updateTable(editingTable._id, { tableNumber: tableNumber.trim(), capacity: Number(capacity) });
      } else {
        await addTable(restaurant._id, { tableNumber: tableNumber.trim(), capacity: Number(capacity) });
      }

      setModalOpen(false);
      await fetchTables();
    } catch (err) {
      setModalError(err.response?.data?.message || 'Failed to save table.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (table) => {
    try {
      await updateTable(table._id, { isActive: !table.isActive });
      setTables((prev) =>
        prev.map((t) => (t._id === table._id ? { ...t, isActive: !t.isActive } : t))
      );
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update table status.');
    }
  };

  const handleDelete = async (tableId) => {
    if (!window.confirm('Delete this table? Cannot be deleted if upcoming bookings exist.')) return;
    try {
      await deleteTable(tableId);
      setTables((prev) => prev.filter((t) => t._id !== tableId));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete table.');
    }
  };

  if (loading && tables.length === 0) return <Loader />;

  return (
    <div className="table-management-page">
      <div className="dash-panel">
        <div className="dash-panel-header">
          <div>
            <h3 className="dash-panel-title">Table Layout & Management</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              Define dining tables and guest capacities for {restaurant?.restaurantName}.
            </p>
          </div>

          <button type="button" className="btn-primary" onClick={openAddModal}>
            <Plus size={16} style={{ display: 'inline', marginRight: '4px' }} /> Add Table
          </button>
        </div>
      </div>

      <div className="dash-panel">
        {tables.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '0.5rem' }}>🪑</span>
            <h4 style={{ color: 'var(--text-primary)' }}>No Tables Added Yet</h4>
            <p style={{ fontSize: '0.85rem' }}>
              Add tables so customers can book guaranteed seats during pre-ordering.
            </p>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
              gap: '1.25rem',
            }}
          >
            {tables.map((t) => (
              <div
                key={t._id}
                style={{
                  background: t.isActive ? '#ffffff' : '#F9FAFB',
                  border: `2px solid ${t.isActive ? 'var(--border)' : '#E5E7EB'}`,
                  borderRadius: 'var(--radius-md)',
                  padding: '1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                  opacity: t.isActive ? 1 : 0.65,
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '2rem' }}>🪑</span>
                  <span
                    className={`badge ${t.isActive ? 'badge-ready' : 'badge-cancelled'}`}
                    style={{ fontSize: '0.72rem', cursor: 'pointer' }}
                    onClick={() => handleToggleActive(t)}
                    title="Click to toggle active status"
                  >
                    {t.isActive ? 'Active' : 'Disabled'}
                  </span>
                </div>

                <div>
                  <h4 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Table #{t.tableNumber}</h4>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      color: 'var(--text-secondary)',
                      fontSize: '0.85rem',
                      marginTop: '0.2rem',
                    }}
                  >
                    <Users size={14} /> Capacity: <strong>{t.capacity} Guests</strong>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    gap: '0.5rem',
                    paddingTop: '0.75rem',
                    borderTop: '1px solid var(--border-light)',
                    marginTop: 'auto',
                  }}
                >
                  <button
                    type="button"
                    className="table-action-btn btn-table-edit"
                    style={{ flex: 1, justifyContent: 'center' }}
                    onClick={() => openEditModal(t)}
                  >
                    <Edit2 size={13} /> Edit
                  </button>

                  <button
                    type="button"
                    className="table-action-btn btn-table-delete"
                    onClick={() => handleDelete(t._id)}
                    title="Delete Table"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ─── Add / Edit Modal ──────────────────────────────────────────────── */}
      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal-content-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{editingTable ? 'Edit Table' : 'Add New Table'}</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setModalOpen(false)}
              >
                <X size={20} />
              </button>
            </div>

            {modalError && <div className="alert alert-error">{modalError}</div>}

            <form onSubmit={handleSaveTable}>
              <div className="form-group">
                <label className="form-label">Table Number / Label *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. 1, 4B, Rooftop-2"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Seating Capacity (Guests) *</label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  className="form-input"
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button
                  type="button"
                  className="btn-outline"
                  style={{ flex: 1 }}
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  style={{ flex: 2 }}
                  disabled={saving}
                >
                  {saving ? 'Saving...' : editingTable ? 'Save Changes' : 'Add Table'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TableManagement;
