import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Store, Clock, MapPin, Image, Check, AlertCircle } from 'lucide-react';
import { getMyRestaurant, setupRestaurant } from '../../services/api';
import Loader from '../../components/Loader';
import '../../styles/Auth.css';
import '../../styles/global.css';

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const RestaurantSetup = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Form Fields
  const [formData, setFormData] = useState({
    restaurantName: '',
    description: '',
    cuisine: '',
    email: '',
    mobile: '',
    address: '',
    city: '',
    openingTime: '11:00',
    closingTime: '23:00',
    preparationTime: 30,
    bookingDuration: 60,
  });

  const [operatingDays, setOperatingDays] = useState(DAYS_OF_WEEK);
  const [logoFile, setLogoFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);

  useEffect(() => {
    // If the owner already completed setup, redirect to dashboard
    const checkExisting = async () => {
      try {
        const { data } = await getMyRestaurant();
        if (data && data.isSetupComplete) {
          navigate('/dashboard');
        }
      } catch (err) {
        // 404 is expected for first-time owners
      } finally {
        setLoading(false);
      }
    };

    checkExisting();
  }, [navigate]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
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

    if (
      !formData.restaurantName.trim() ||
      !formData.description.trim() ||
      !formData.address.trim() ||
      !formData.city.trim() ||
      !formData.cuisine.trim()
    ) {
      return setError('Please fill in all required fields (Name, Description, Cuisine, Address, City).');
    }

    try {
      setSubmitting(true);
      setError('');

      // Build Multipart Form Data
      const data = new FormData();
      data.append('restaurantName', formData.restaurantName.trim());
      data.append('description', formData.description.trim());
      data.append('cuisine', formData.cuisine.trim());
      data.append('email', formData.email.trim());
      data.append('mobile', formData.mobile.trim());
      data.append('address', formData.address.trim());
      data.append('city', formData.city.trim());
      data.append('openingTime', formData.openingTime);
      data.append('closingTime', formData.closingTime);
      data.append('preparationTime', formData.preparationTime);
      data.append('bookingDuration', formData.bookingDuration);
      data.append('operatingDays', operatingDays.join(','));

      if (logoFile) data.append('logo', logoFile);
      if (coverFile) data.append('coverImage', coverFile);

      await setupRestaurant(data);

      // On success, proceed directly to restaurant dashboard
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.error 
        ? `${err.response?.data?.message}: ${err.response?.data?.error}`
        : (err.response?.data?.message || err.message || 'Failed to setup restaurant. Please check inputs.');
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div style={{ maxWidth: '850px', margin: '3rem auto', padding: '0 1.5rem 5rem' }}>
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <span className="badge badge-confirmed" style={{ marginBottom: '0.75rem', fontSize: '0.85rem' }}>
          Step 2 of 2
        </span>
        <h1 style={{ fontSize: '2.4rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          Set Up Your Restaurant Profile
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginTop: '0.3rem' }}>
          Fill in your restaurant details to start accepting scheduled table pre-orders.
        </p>
      </div>

      <div className="card" style={{ padding: '2.5rem' }}>
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* 1. Basic Info */}
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Store size={20} color="var(--primary)" /> 1. Restaurant Basics
          </h3>

          <div className="form-group">
            <label className="form-label">Restaurant Name *</label>
            <input
              type="text"
              name="restaurantName"
              className="form-input"
              placeholder="e.g. Royal Punjab Biryani House"
              value={formData.restaurantName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Cuisines Served (comma separated) *</label>
            <input
              type="text"
              name="cuisine"
              className="form-input"
              placeholder="e.g. North Indian, Biryani, Mughlai, Fast Food"
              value={formData.cuisine}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">About / Description *</label>
            <textarea
              name="description"
              className="form-input"
              rows={3}
              placeholder="Tell customers about your specialties, ambiance, and dining experience..."
              value={formData.description}
              onChange={handleChange}
              required
            />
          </div>

          {/* 2. Contact & Address */}
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '2rem 0 1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MapPin size={20} color="var(--primary)" /> 2. Location & Contact
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Street Address *</label>
              <input
                type="text"
                name="address"
                className="form-input"
                placeholder="Shop 12, 80 Feet Road, 4th Block"
                value={formData.address}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">City *</label>
              <input
                type="text"
                name="city"
                className="form-input"
                placeholder="e.g. Bangalore"
                value={formData.city}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Official Email</label>
              <input
                type="email"
                name="email"
                className="form-input"
                placeholder="contact@restaurant.com"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Restaurant Phone Number</label>
              <input
                type="tel"
                name="mobile"
                className="form-input"
                placeholder="9876543210"
                value={formData.mobile}
                onChange={handleChange}
                maxLength={10}
              />
            </div>
          </div>

          {/* 3. Timings & Preparation */}
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '2rem 0 1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Clock size={20} color="var(--primary)" /> 3. Operating Hours & Kitchen Speed
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Opening Time *</label>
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
              <label className="form-label">Closing Time *</label>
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
              <label className="form-label">Avg Prep Time (Minutes)</label>
              <input
                type="number"
                name="preparationTime"
                min={10}
                max={120}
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

          {/* 4. Branding Images */}
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '2rem 0 1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Image size={20} color="var(--primary)" /> 4. Restaurant Cover Banner
          </h3>

          <div className="form-group">
            <label className="form-label">Cover Photo (Optional)</label>
            <input
              type="file"
              accept="image/*"
              className="form-input"
              onChange={handleCoverChange}
            />
            {coverPreview && (
              <div style={{ marginTop: '1rem', height: '180px', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                <img src={coverPreview} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            )}
          </div>

          <button
            type="submit"
            className="btn-primary"
            style={{ width: '100%', padding: '0.95rem', fontSize: '1.05rem', marginTop: '2rem' }}
            disabled={submitting}
          >
            {submitting ? 'Setting Up Restaurant...' : 'Complete Setup & Open Dashboard →'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RestaurantSetup;
