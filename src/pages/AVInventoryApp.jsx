import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { WalletStatus } from '../components/ConnectWallet';
import { SubscriptionStatus } from '../components/SubscriptionStatus';
import { useAuth } from '../contexts/AuthContext';
import './AVInventoryApp.css';

const API_URL = (() => {
  const host = window.location.hostname;
  const protocol = window.location.protocol;
  if (host === 'localhost' || host === '127.0.0.1') {
    return `${protocol}//${host}:3001/api`;
  }
  return `${protocol}//${host}/api`;
})();

const DEVICE_TYPES = [
  'Projector', 'Display', 'Camera', 'Microphone', 'Speaker',
  'Mixer', 'Amplifier', 'Switcher', 'Recorder', 'Laptop',
  'Tablet', 'Cable', 'Accessory', 'Other'
];

const STATUS_OPTIONS = [
  { value: 'available', label: 'Available', color: '#10b981' },
  { value: 'in-use', label: 'In Use', color: '#3b82f6' },
  { value: 'maintenance', label: 'Maintenance', color: '#f59e0b' },
  { value: 'retired', label: 'Retired', color: '#6b7280' },
  { value: 'missing', label: 'Missing', color: '#ef4444' }
];

function AVInventoryApp() {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingDevice, setEditingDevice] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');
  const { token, subscription } = useAuth();

  // Helper function to get auth headers
  const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  });

  const [formData, setFormData] = useState({
    name: '',
    type: '',
    serial_number: '',
    asset_tag: '',
    manufacturer: '',
    model: '',
    location: '',
    status: 'available',
    notes: ''
  });

  useEffect(() => {
    fetchDevices();
  }, [searchTerm, filterStatus, filterType]);

  const fetchDevices = async () => {
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (filterStatus) params.append('status', filterStatus);
      if (filterType) params.append('type', filterType);

      const response = await fetch(`${API_URL}/devices?${params}`, {
        headers: getAuthHeaders()
      });
      if (!response.ok) throw new Error('Failed to fetch devices');
      const data = await response.json();
      setDevices(data.devices);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editingDevice
        ? `${API_URL}/devices/${editingDevice.id}`
        : `${API_URL}/devices`;

      const response = await fetch(url, {
        method: editingDevice ? 'PUT' : 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to save device');
      }

      await fetchDevices();
      resetForm();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (device) => {
    setFormData({
      name: device.name || '',
      type: device.type || '',
      serial_number: device.serial_number || '',
      asset_tag: device.asset_tag || '',
      manufacturer: device.manufacturer || '',
      model: device.model || '',
      location: device.location || '',
      status: device.status || 'available',
      notes: device.notes || ''
    });
    setEditingDevice(device);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this device?')) return;

    try {
      const response = await fetch(`${API_URL}/devices/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });

      if (!response.ok) throw new Error('Failed to delete device');
      await fetchDevices();
    } catch (err) {
      setError(err.message);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      type: '',
      serial_number: '',
      asset_tag: '',
      manufacturer: '',
      model: '',
      location: '',
      status: 'available',
      notes: ''
    });
    setEditingDevice(null);
    setShowForm(false);
  };

  const getStatusStyle = (status) => {
    const option = STATUS_OPTIONS.find(o => o.value === status);
    return option ? { backgroundColor: option.color } : {};
  };

  return (
    <div className="av-app">
      <header className="av-app-header">
        <div className="av-app-header-content">
          <div className="av-app-header-left">
            <Link to="/" className="av-app-back">Back to Home</Link>
            <h1>AV Inventory Manager</h1>
          </div>
          <div className="av-app-header-right">
            <SubscriptionStatus subscription={subscription} />
            <WalletStatus />
            <button className="av-app-add-btn" onClick={() => setShowForm(true)}>
              + Add Device
            </button>
          </div>
        </div>
      </header>

      <main className="av-app-main">
        {error && (
          <div className="av-app-error">
            {error}
            <button onClick={() => setError(null)}>Dismiss</button>
          </div>
        )}

        {/* Filters */}
        <div className="av-app-filters">
          <input
            type="text"
            placeholder="Search devices..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="av-app-search"
          />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="av-app-filter-select"
          >
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="av-app-filter-select"
          >
            <option value="">All Types</option>
            {DEVICE_TYPES.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        {/* Stats */}
        <div className="av-app-stats">
          <div className="av-app-stat">
            <span className="av-app-stat-number">{devices.length}</span>
            <span className="av-app-stat-label">Total Devices</span>
          </div>
          <div className="av-app-stat">
            <span className="av-app-stat-number">
              {devices.filter(d => d.status === 'available').length}
            </span>
            <span className="av-app-stat-label">Available</span>
          </div>
          <div className="av-app-stat">
            <span className="av-app-stat-number">
              {devices.filter(d => d.status === 'in-use').length}
            </span>
            <span className="av-app-stat-label">In Use</span>
          </div>
          <div className="av-app-stat">
            <span className="av-app-stat-number">
              {devices.filter(d => d.status === 'maintenance').length}
            </span>
            <span className="av-app-stat-label">Maintenance</span>
          </div>
        </div>

        {/* Device List */}
        {loading ? (
          <div className="av-app-loading">Loading devices...</div>
        ) : devices.length === 0 ? (
          <div className="av-app-empty">
            <p>No devices found</p>
            <button onClick={() => setShowForm(true)}>Add your first device</button>
          </div>
        ) : (
          <div className="av-app-table-container">
            <table className="av-app-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Serial Number</th>
                  <th>Asset Tag</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {devices.map(device => (
                  <tr key={device.id}>
                    <td>
                      <div className="av-app-device-name">
                        {device.name}
                        {device.manufacturer && device.model && (
                          <span className="av-app-device-model">
                            {device.manufacturer} {device.model}
                          </span>
                        )}
                      </div>
                    </td>
                    <td>{device.type}</td>
                    <td><code>{device.serial_number || '-'}</code></td>
                    <td><code>{device.asset_tag || '-'}</code></td>
                    <td>{device.location || '-'}</td>
                    <td>
                      <span className="av-app-status" style={getStatusStyle(device.status)}>
                        {STATUS_OPTIONS.find(o => o.value === device.status)?.label || device.status}
                      </span>
                    </td>
                    <td>
                      <div className="av-app-actions">
                        <button onClick={() => handleEdit(device)} className="av-app-edit-btn">
                          Edit
                        </button>
                        <button onClick={() => handleDelete(device.id)} className="av-app-delete-btn">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Add/Edit Form Modal */}
        {showForm && (
          <div className="av-app-modal-overlay" onClick={resetForm}>
            <div className="av-app-modal" onClick={e => e.stopPropagation()}>
              <h2>{editingDevice ? 'Edit Device' : 'Add New Device'}</h2>
              <form onSubmit={handleSubmit}>
                <div className="av-app-form-grid">
                  <div className="av-app-form-group">
                    <label>Device Name *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      required
                      placeholder="e.g., Conference Room Projector"
                    />
                  </div>

                  <div className="av-app-form-group">
                    <label>Type *</label>
                    <select
                      value={formData.type}
                      onChange={e => setFormData({ ...formData, type: e.target.value })}
                      required
                    >
                      <option value="">Select type...</option>
                      {DEVICE_TYPES.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>

                  <div className="av-app-form-group">
                    <label>Serial Number</label>
                    <input
                      type="text"
                      value={formData.serial_number}
                      onChange={e => setFormData({ ...formData, serial_number: e.target.value })}
                      placeholder="e.g., SN-123456789"
                    />
                  </div>

                  <div className="av-app-form-group">
                    <label>Asset Tag</label>
                    <input
                      type="text"
                      value={formData.asset_tag}
                      onChange={e => setFormData({ ...formData, asset_tag: e.target.value })}
                      placeholder="e.g., AV-001234"
                    />
                  </div>

                  <div className="av-app-form-group">
                    <label>Manufacturer</label>
                    <input
                      type="text"
                      value={formData.manufacturer}
                      onChange={e => setFormData({ ...formData, manufacturer: e.target.value })}
                      placeholder="e.g., Sony, Epson, Shure"
                    />
                  </div>

                  <div className="av-app-form-group">
                    <label>Model</label>
                    <input
                      type="text"
                      value={formData.model}
                      onChange={e => setFormData({ ...formData, model: e.target.value })}
                      placeholder="e.g., VPL-FHZ75"
                    />
                  </div>

                  <div className="av-app-form-group">
                    <label>Location</label>
                    <input
                      type="text"
                      value={formData.location}
                      onChange={e => setFormData({ ...formData, location: e.target.value })}
                      placeholder="e.g., Room 101, Storage A"
                    />
                  </div>

                  <div className="av-app-form-group">
                    <label>Status</label>
                    <select
                      value={formData.status}
                      onChange={e => setFormData({ ...formData, status: e.target.value })}
                    >
                      {STATUS_OPTIONS.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>

                  <div className="av-app-form-group av-app-form-full">
                    <label>Notes</label>
                    <textarea
                      value={formData.notes}
                      onChange={e => setFormData({ ...formData, notes: e.target.value })}
                      placeholder="Additional notes about this device..."
                      rows={3}
                    />
                  </div>
                </div>

                <div className="av-app-form-actions">
                  <button type="button" onClick={resetForm} className="av-app-cancel-btn">
                    Cancel
                  </button>
                  <button type="submit" className="av-app-submit-btn">
                    {editingDevice ? 'Update Device' : 'Add Device'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default AVInventoryApp;
