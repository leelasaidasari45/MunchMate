import { useState, useEffect } from 'react';
import { Store, MapPin, Clock, Image, Check, AlertCircle } from 'lucide-react';
import { useRestaurant } from '../../components/restaurant/DashboardLayout';
import { updateRestaurant } from '../../services/api';

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const RestaurantProfile = () => {
  const { restaurant, fetchRestaurant } = useRestaurant();

  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });

  const [formData, setFormData] = useState({
    restaurantName: '',
    description: '',
    cuisine: '',
    address: '',
    city: '',
    email: '',
    mobile: '',
    openingTime: '11:00',
    closingTime: '23:00',
    preparationTime: 30,
    bookingDuration: 60,
  });

  const [operatingDays, setOperatingDays] = useState(DAYS_OF_WEEK);
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);

  useEffect(() => {
    if (restaurant) {
      setFormData({
        restaurantName: restaurant.restaurantName || '',
        description: restaurant.description || '',
        cuisine: Array.isArray(restaurant.cuisine) ? restaurant.cuisine.join(', ') : restaurant.cuisine || '',
        address: restaurant.address || '',
        city: restaurant.city || '',
        email: restaurant.email || '',
        mobile: restaurant.mobile || '',
        openingTime: restaurant.openingTime || '11:00',
        closingTime: restaurant.closingTime || '23:00',
        preparationTime: restaurant.preparationTime || 30,
        bookingDuration: restaurant.bookingDuration || 60,
      });

      if (restaurant.operatingDays) {
        setOperatingDays(restaurant.operatingDays);
      }
      if (restaurant.coverImage) {
        setCoverPreview(restaurant.coverImage);
      }
    }
  }, [restaurant]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (msg.text) setMsg({ text: '', type: '' });
  };

  const toggleDay = (day) => {
    setOperatingDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleCoverChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCoverFile(file);
      setCoverPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setMsg({ text: '', type: '' });

      const data = new FormData();
      data.append('restaurantName', formData.restaurantName.trim());
      data.append('description', formData.description.trim());
      data.append('cuisine', formData.cuisine.trim());
      data.append('address', formData.address.trim());
      data.append('city', formData.city.trim());
      data.append('email', formData.email.trim());
      data.append('mobile', formData.mobile.trim());
      data.append('openingTime', formData.openingTime);
      data.append('closingTime', formData.closingTime);
      data.append('preparationTime', formData.preparationTime);
      data.append('bookingDuration', formData.bookingDuration);
      data.append('operatingDays', operatingDays.join(','));

      if (coverFile) {
        data.append('coverImage', coverFile);
      }

      await updateRestaurant(restaurant._id, data);
      await fetchRestaurant();
      setMsg({ text: 'Restaurant profile updated successfully!', type: 'success' });
    } catch (err) {
      setMsg({
        text: err.response?.data?.message || 'Failed to update restaurant profile.',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="restaurant-profile-page" style={{ maxWidth: '900px' }}>
      <div className="dash-panel">
        <h3 className="dash-panel-title" style={{ marginBottom: '1.5rem' }}>
          Edit Restaurant Profile & Timings
        </h3>

        {msg.text && (
          <div className={`alert ${msg.type === 'success' ? 'alert-success' : 'alert-error'}`}>
            {msg.text}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Restaurant Name *</label>
            <input
              type="text"
              name="restaurantName"
              className="form-input"
              value={formData.restaurantName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Cuisines (comma-separated) *</label>
            <input
              type="text"
              name="cuisine"
              className="form-input"
              value={formData.cuisine}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">About / Description</label>
            <textarea
              name="description"
              className="form-input"
              rows={3}
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Address</label>
              <input
                type="text"
                name="address"
                className="form-input"
                value={formData.address}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">City</label>
              <input
                type="text"
                name="city"
                className="form-input"
                value={formData.city}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Contact Email</label>
              <input
                type="email"
                name="email"
                className="form-input"
                value={formData.email}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Contact Phone</label>
              <input
                type="tel"
                name="mobile"
                className="form-input"
                maxLength={10}
                value={formData.mobile}
                onChange={handleChange}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Opening Time</label>
              <input
                type="time"
                name="openingTime"
                className="form-input"
                value={formData.openingTime}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Closing Time</label>
              <input
                type="time"
                name="closingTime"
                className="form-input"
                value={formData.closingTime}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Kitchen Prep Duration (min)</label>
              <input
                type="number"
                name="preparationTime"
                className="form-input"
                value={formData.preparationTime}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Operating Days</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {DAYS_OF_WEEK.map((day) => {
                const isSelected = operatingDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    style={{
                      padding: '0.4rem 0.85rem',
                      borderRadius: '100px',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      border: '1.5px solid var(--border)',
                      background: isSelected ? 'var(--primary)' : '#fff',
                      color: isSelected ? '#fff' : 'var(--text-secondary)',
                      cursor: 'pointer',
                    }}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Update Cover Photo</label>
            <input
              type="file"
              accept="image/*"
              className="form-input"
              onChange={handleCoverChange}
            />
            {coverPreview && (
              <div
                style={{
                  marginTop: '0.75rem',
                  height: '140px',
                  borderRadius: 'var(--radius-sm)',
                  overflow: 'hidden',
                }}
              >
                <img
                  src={coverPreview}
                  alt="Cover Preview"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
            )}
          </div>

          <button
            type="submit"
            className="btn-primary"
            style={{ marginTop: '1.5rem', padding: '0.8rem 2rem' }}
            disabled={saving}
          >
            {saving ? 'Saving Changes...' : 'Save Profile Changes'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RestaurantProfile;
