import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, X, Check, Eye, EyeOff } from 'lucide-react';
import { useRestaurant } from '../../components/restaurant/DashboardLayout';
import {
  getMenuByRestaurant,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
  toggleMenuItemAvailability,
} from '../../services/api';
import Loader from '../../components/Loader';

const CATEGORIES = ['All', 'Starters', 'Main Course', 'Breads', 'Desserts', 'Beverages'];

const MenuManagement = () => {
  const { restaurant } = useRestaurant();

  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('All');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null); // null = add, obj = edit
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  // Form Fields
  const [foodName, setFoodName] = useState('');
  const [category, setCategory] = useState('Main Course');
  const [foodType, setFoodType] = useState('veg');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const fetchMenu = async () => {
    if (!restaurant?._id) return;
    try {
      setLoading(true);
      const { data } = await getMenuByRestaurant(restaurant._id);
      setMenu(data.menuItems || data.menu || (Array.isArray(data) ? data : []));
    } catch (err) {
      console.error('Failed to load menu:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenu();
  }, [restaurant?._id]);

  const openAddModal = () => {
    setEditingItem(null);
    setFoodName('');
    setCategory('Main Course');
    setFoodType('veg');
    setPrice('');
    setDescription('');
    setImageFile(null);
    setPreviewUrl(null);
    setModalError('');
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setFoodName(item.foodName);
    setCategory(item.category || 'Main Course');
    setFoodType(item.foodType || 'veg');
    setPrice(item.price);
    setDescription(item.description || '');
    setImageFile(null);
    setPreviewUrl(item.image || null);
    setModalError('');
    setModalOpen(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSaveItem = async (e) => {
    e.preventDefault();
    if (!foodName.trim() || !price) {
      return setModalError('Food name and price are required.');
    }

    try {
      setSaving(true);
      setModalError('');

      const formData = new FormData();
      formData.append('foodName', foodName.trim());
      formData.append('category', category);
      formData.append('foodType', foodType);
      formData.append('price', price);
      formData.append('description', description.trim());
      if (imageFile) {
        formData.append('image', imageFile);
      }

      if (editingItem) {
        await updateMenuItem(editingItem._id, formData);
      } else {
        await addMenuItem(restaurant._id, formData);
      }

      setModalOpen(false);
      await fetchMenu();
    } catch (err) {
      setModalError(err.response?.data?.message || 'Failed to save menu item.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (itemId) => {
    try {
      await toggleMenuItemAvailability(itemId);
      setMenu((prev) =>
        prev.map((item) =>
          item._id === itemId ? { ...item, isAvailable: !item.isAvailable } : item
        )
      );
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to toggle availability.');
    }
  };

  const handleDelete = async (itemId) => {
    if (!window.confirm('Are you sure you want to delete this dish permanently?')) return;
    try {
      await deleteMenuItem(itemId);
      setMenu((prev) => prev.filter((i) => i._id !== itemId));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete dish.');
    }
  };

  const safeMenu = Array.isArray(menu) ? menu : [];
  const filteredMenu = safeMenu.filter((item) => {
    const matchesCat = selectedCat === 'All' || item.category === selectedCat;
    const matchesSearch =
      !search.trim() ||
      item.foodName.toLowerCase().includes(search.toLowerCase()) ||
      (item.description && item.description.toLowerCase().includes(search.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  if (loading && menu.length === 0) return <Loader />;

  return (
    <div className="menu-management-page">
      {/* ─── Header Controls ────────────────────────────────────────────────── */}
      <div className="dash-panel">
        <div className="dash-panel-header">
          <div>
            <h3 className="dash-panel-title">Menu Management</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              Add and manage food items served at {restaurant?.restaurantName}.
            </p>
          </div>

          <button type="button" className="btn-primary" onClick={openAddModal}>
            <Plus size={16} style={{ display: 'inline', marginRight: '4px' }} /> Add New Dish
          </button>
        </div>

        {/* Filter bar */}
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="search-input-wrap" style={{ flex: 1, minWidth: '220px' }}>
            <Search size={16} className="search-icon" />
            <input
              type="text"
              className="form-input"
              placeholder="Search dishes by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: '2.5rem' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.4rem', overflowX: 'auto' }}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`cuisine-pill ${selectedCat === cat ? 'active' : ''}`}
                onClick={() => setSelectedCat(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ─── Dishes Table / Grid ────────────────────────────────────────────── */}
      <div className="dash-panel">
        {filteredMenu.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '0.5rem' }}>🍲</span>
            <h4 style={{ color: 'var(--text-primary)' }}>No Food Items Found</h4>
            <p style={{ fontSize: '0.85rem' }}>Click "Add New Dish" above to add your first menu item.</p>
          </div>
        ) : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Dish</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMenu.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.foodName}
                            style={{
                              width: '45px',
                              height: '45px',
                              borderRadius: 'var(--radius-sm)',
                              objectFit: 'cover',
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: '45px',
                              height: '45px',
                              borderRadius: 'var(--radius-sm)',
                              background: 'var(--primary-light)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '1.25rem',
                            }}
                          >
                            🥘
                          </div>
                        )}
                        <div>
                          <div style={{ fontWeight: 700 }}>{item.foodName}</div>
                          <div
                            style={{
                              fontSize: '0.75rem',
                              color: 'var(--text-muted)',
                              maxWidth: '220px',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {item.description}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-scheduled">{item.category || 'General'}</span>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          item.foodType === 'veg' ? 'badge-ready' : 'badge-cancelled'
                        }`}
                      >
                        {item.foodType === 'veg' ? 'Veg' : 'Non-Veg'}
                      </span>
                    </td>
                    <td>
                      <strong>₹{item.price}</strong>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => handleToggle(item._id)}
                        className={`table-action-btn ${
                          item.isAvailable ? 'btn-table-edit' : 'btn-table-delete'
                        }`}
                        title="Click to toggle available status"
                      >
                        {item.isAvailable ? <Eye size={12} /> : <EyeOff size={12} />}
                        {item.isAvailable ? 'Available' : 'Sold Out'}
                      </button>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button
                          type="button"
                          className="table-action-btn btn-table-edit"
                          onClick={() => openEditModal(item)}
                          title="Edit Dish"
                        >
                          <Edit2 size={13} /> Edit
                        </button>
                        <button
                          type="button"
                          className="table-action-btn btn-table-delete"
                          onClick={() => handleDelete(item._id)}
                          title="Delete Dish"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ─── Add / Edit Modal ──────────────────────────────────────────────── */}
      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal-content-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{editingItem ? 'Edit Dish' : 'Add New Dish'}</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setModalOpen(false)}
              >
                <X size={20} />
              </button>
            </div>

            {modalError && <div className="alert alert-error">{modalError}</div>}

            <form onSubmit={handleSaveItem}>
              <div className="form-group">
                <label className="form-label">Dish Name *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Paneer Tikka Masala"
                  value={foodName}
                  onChange={(e) => setFoodName(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select
                    className="form-input"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="Starters">Starters</option>
                    <option value="Main Course">Main Course</option>
                    <option value="Breads">Breads</option>
                    <option value="Desserts">Desserts</option>
                    <option value="Beverages">Beverages</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Type *</label>
                  <select
                    className="form-input"
                    value={foodType}
                    onChange={(e) => setFoodType(e.target.value)}
                  >
                    <option value="veg">🟢 Vegetarian</option>
                    <option value="non-veg">🔴 Non-Vegetarian</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Price (₹) *</label>
                <input
                  type="number"
                  min={1}
                  className="form-input"
                  placeholder="e.g. 280"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-input"
                  rows={2}
                  placeholder="Briefly describe preparation, ingredients or spices..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Dish Image (Optional)</label>
                <input
                  type="file"
                  accept="image/*"
                  className="form-input"
                  onChange={handleImageChange}
                />
                {previewUrl && (
                  <div
                    style={{
                      marginTop: '0.75rem',
                      height: '110px',
                      borderRadius: 'var(--radius-sm)',
                      overflow: 'hidden',
                    }}
                  >
                    <img
                      src={previewUrl}
                      alt="Preview"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                )}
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
                  {saving ? 'Saving...' : editingItem ? 'Save Changes' : 'Add Dish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MenuManagement;
