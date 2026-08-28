import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  getMyRequests,
  createRequest,
  updateRequest,
  deleteRequest,
} from '../services/api';

export default function ServiceRequests() {
  const [requests, setRequests] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    category: 'Hardware Support',
    description: '',
  });
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const userEmail = localStorage.getItem('userEmail') || 'User';
  const userName = localStorage.getItem('userName') || '';

  const categories = [
    'Hardware Support',
    'Software Installation',
    'Network Issue',
    'Account & Access',
    'Security Incident',
    'General Inquiry',
    'Other',
  ];

  useEffect(() => {
    loadRequests();
  }, []);

  const showNotification = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => {
      setMessage({ text: '', type: '' });
    }, 4000);
  };

  const loadRequests = async () => {
    setLoading(true);
    try {
      const response = await getMyRequests();
      setRequests(response.data || []);
    } catch (err) {
      if (err.response?.status === 401) {
        showNotification('Session expired. Please log in again.', 'error');
        setTimeout(() => navigate('/login'), 1500);
      } else {
        showNotification(
          err.response?.data?.message || 'Failed to load service requests.',
          'error'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.category.trim() || !formData.description.trim()) {
      showNotification('Please fill in all required fields.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        await updateRequest(editingId, formData);
        showNotification('Service request updated successfully!', 'success');
      } else {
        await createRequest(formData);
        showNotification('Service request created successfully!', 'success');
      }
      setFormData({ title: '', category: 'Hardware Support', description: '' });
      setEditingId(null);
      await loadRequests();
    } catch (err) {
      const errorMsg =
        typeof err.response?.data === 'string'
          ? err.response.data
          : err.response?.data?.message || 'Operation failed. Please try again.';
      showNotification(errorMsg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (req) => {
    setEditingId(req.id);
    setFormData({
      title: req.title || '',
      category: req.category || 'Hardware Support',
      description: req.description || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData({ title: '', category: 'Hardware Support', description: '' });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this service request? This action cannot be undone.')) {
      try {
        await deleteRequest(id);
        showNotification('Service request deleted successfully!', 'success');
        await loadRequests();
      } catch (err) {
        const errorMsg =
          typeof err.response?.data === 'string'
            ? err.response.data
            : err.response?.data?.message || 'Failed to delete service request.';
        showNotification(errorMsg, 'error');
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userName');
    navigate('/login');
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return dateStr;
    }
  };

  return (
    <div style={styles.page}>
      {/* Top Navbar */}
      <header style={styles.navbar}>
        <div style={styles.navBrand}>
          <span style={styles.brandIcon}>📋</span>
          <span style={styles.brandTitle}>Service Request Portal</span>
        </div>
        <div style={styles.navRight}>
          <div style={styles.userBadge}>
            <span style={styles.userDot}></span>
            <span>{userName ? `${userName} (${userEmail})` : userEmail}</span>
          </div>
          <Link to="/dashboard" style={styles.navLink}>
            Dashboard
          </Link>
          <button onClick={handleLogout} style={styles.logoutBtn}>
            Logout
          </button>
        </div>
      </header>

      <main style={styles.container}>
        {/* Banner message */}
        {message.text && (
          <div
            style={{
              ...styles.alert,
              ...(message.type === 'error' ? styles.alertError : styles.alertSuccess),
            }}
          >
            <span>{message.type === 'error' ? '⚠️' : '✅'}</span>
            <span>{message.text}</span>
          </div>
        )}

        {/* Create / Edit Form Card */}
        <section style={styles.card}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>
              {editingId ? `✏️ Edit Service Request (#${editingId})` : '➕ Create New Service Request'}
            </h3>
            <p style={styles.cardSubtitle}>
              {editingId
                ? 'Update your request details below and save the changes.'
                : 'Fill out the form below to submit a new service ticket.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.formGrid}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>
                  Title <span style={styles.req}>*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  placeholder="e.g. Laptop display flickering"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  style={styles.input}
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>
                  Category <span style={styles.req}>*</span>
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  style={styles.select}
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>
                Description <span style={styles.req}>*</span>
              </label>
              <textarea
                name="description"
                placeholder="Provide detailed description of the service needed..."
                value={formData.description}
                onChange={handleChange}
                rows="3"
                required
                style={styles.textarea}
              />
            </div>

            <div style={styles.formActions}>
              <button
                type="submit"
                disabled={submitting}
                style={{
                  ...styles.submitBtn,
                  opacity: submitting ? 0.7 : 1,
                  cursor: submitting ? 'not-allowed' : 'pointer',
                }}
              >
                {submitting
                  ? 'Saving...'
                  : editingId
                  ? 'Save Changes'
                  : 'Submit Request'}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  style={styles.cancelBtn}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Requests List Section */}
        <section style={{ ...styles.card, marginTop: '24px' }}>
          <div style={styles.listHeader}>
            <div>
              <h3 style={styles.cardTitle}>My Service Requests</h3>
              <p style={styles.cardSubtitle}>
                Protected records associated with your account ({requests.length} total)
              </p>
            </div>
            <button onClick={loadRequests} style={styles.refreshBtn}>
              🔄 Refresh
            </button>
          </div>

          {loading ? (
            <div style={styles.loadingBox}>Loading service requests...</div>
          ) : requests.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={{ fontSize: '40px', marginBottom: '10px' }}>📂</div>
              <h4>No service requests found</h4>
              <p style={{ color: '#64748b', fontSize: '14px', marginTop: '4px' }}>
                You haven't submitted any service requests yet. Use the form above to create one.
              </p>
            </div>
          ) : (
            <div style={styles.tableWrapper}>
              <table style={styles.table}>
                <thead>
                  <tr style={styles.tableHeaderRow}>
                    <th style={{ ...styles.th, width: '60px' }}>ID</th>
                    <th style={{ ...styles.th, width: '180px' }}>Title</th>
                    <th style={{ ...styles.th, width: '140px' }}>Category</th>
                    <th style={styles.th}>Description</th>
                    <th style={{ ...styles.th, width: '160px' }}>Date Created</th>
                    <th style={{ ...styles.th, width: '150px' }}>Created By</th>
                    <th style={{ ...styles.th, width: '150px', textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((req, idx) => (
                    <tr
                      key={req.id}
                      style={{
                        ...styles.tableRow,
                        backgroundColor: idx % 2 === 0 ? '#ffffff' : '#f8fafc',
                      }}
                    >
                      <td style={{ ...styles.td, fontWeight: '700', color: '#2563eb' }}>
                        #{req.id}
                      </td>
                      <td style={{ ...styles.td, fontWeight: '600', color: '#0f172a' }}>
                        {req.title}
                      </td>
                      <td style={styles.td}>
                        <span style={styles.categoryBadge}>{req.category || 'General'}</span>
                      </td>
                      <td style={{ ...styles.td, color: '#475569', fontSize: '13px' }}>
                        {req.description}
                      </td>
                      <td style={{ ...styles.td, fontSize: '13px', color: '#64748b' }}>
                        {formatDate(req.dateCreated)}
                      </td>
                      <td style={{ ...styles.td, fontSize: '13px' }}>
                        <span style={styles.authorBadge}>
                          👤 {req.createdBy?.name || req.createdBy?.email || userEmail}
                        </span>
                      </td>
                      <td style={{ ...styles.td, textAlign: 'center' }}>
                        <div style={styles.actionBtnGroup}>
                          <button
                            onClick={() => handleEdit(req)}
                            style={styles.editBtn}
                            title="Edit this request"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(req.id)}
                            style={styles.deleteBtn}
                            title="Delete this request"
                          >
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
        </section>
      </main>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#f1f5f9',
    display: 'flex',
    flexDirection: 'column',
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  navbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '14px 28px',
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e2e8f0',
    position: 'sticky',
    top: 0,
    zIndex: 50,
  },
  navBrand: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  brandIcon: {
    fontSize: '22px',
  },
  brandTitle: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#0f172a',
  },
  navRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
  },
  userBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '13px',
    color: '#334155',
    backgroundColor: '#f8fafc',
    padding: '6px 12px',
    borderRadius: '20px',
    border: '1px solid #e2e8f0',
  },
  userDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: '#16a34a',
  },
  navLink: {
    textDecoration: 'none',
    fontSize: '13px',
    fontWeight: '600',
    color: '#2563eb',
    padding: '6px 12px',
    borderRadius: '6px',
  },
  logoutBtn: {
    padding: '7px 14px',
    fontSize: '13px',
    fontWeight: '600',
    color: '#dc2626',
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  container: {
    maxWidth: '1100px',
    margin: '24px auto',
    padding: '0 20px',
    width: '100%',
  },
  alert: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '12px 16px',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    marginBottom: '20px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
  },
  alertSuccess: {
    backgroundColor: '#f0fdf4',
    color: '#166534',
    border: '1px solid #bbf7d0',
  },
  alertError: {
    backgroundColor: '#fef2f2',
    color: '#991b1b',
    border: '1px solid #fecaca',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
    border: '1px solid #e2e8f0',
  },
  cardHeader: {
    marginBottom: '18px',
  },
  cardTitle: {
    margin: 0,
    fontSize: '18px',
    fontWeight: '700',
    color: '#0f172a',
  },
  cardSubtitle: {
    margin: '4px 0 0 0',
    fontSize: '13px',
    color: '#64748b',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: '14px',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#334155',
  },
  req: {
    color: '#dc2626',
  },
  input: {
    padding: '10px 12px',
    fontSize: '14px',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#f8fafc',
    outline: 'none',
  },
  select: {
    padding: '10px 12px',
    fontSize: '14px',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#f8fafc',
    outline: 'none',
  },
  textarea: {
    padding: '10px 12px',
    fontSize: '14px',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#f8fafc',
    outline: 'none',
    resize: 'vertical',
    fontFamily: 'inherit',
  },
  formActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginTop: '6px',
  },
  submitBtn: {
    padding: '10px 20px',
    fontSize: '14px',
    fontWeight: '600',
    color: '#ffffff',
    backgroundColor: '#2563eb',
    border: 'none',
    borderRadius: '6px',
  },
  cancelBtn: {
    padding: '10px 16px',
    fontSize: '14px',
    fontWeight: '600',
    color: '#475569',
    backgroundColor: '#f1f5f9',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    cursor: 'pointer',
  },
  listHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
  },
  refreshBtn: {
    padding: '6px 12px',
    fontSize: '12px',
    fontWeight: '600',
    color: '#475569',
    backgroundColor: '#f8fafc',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    cursor: 'pointer',
  },
  loadingBox: {
    textAlign: 'center',
    padding: '40px',
    color: '#64748b',
    fontSize: '14px',
  },
  emptyState: {
    textAlign: 'center',
    padding: '40px 20px',
    backgroundColor: '#f8fafc',
    borderRadius: '8px',
    border: '1px dashed #cbd5e1',
  },
  tableWrapper: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
  },
  tableHeaderRow: {
    backgroundColor: '#f8fafc',
    borderBottom: '2px solid #e2e8f0',
  },
  th: {
    padding: '12px 14px',
    fontSize: '12px',
    fontWeight: '700',
    color: '#475569',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  tableRow: {
    borderBottom: '1px solid #e2e8f0',
    transition: 'background-color 0.15s',
  },
  td: {
    padding: '14px',
    fontSize: '14px',
    verticalAlign: 'middle',
  },
  categoryBadge: {
    display: 'inline-block',
    padding: '3px 8px',
    fontSize: '12px',
    fontWeight: '600',
    color: '#4338ca',
    backgroundColor: '#e0e7ff',
    borderRadius: '12px',
  },
  authorBadge: {
    display: 'inline-block',
    fontSize: '12px',
    color: '#334155',
    backgroundColor: '#f1f5f9',
    padding: '2px 8px',
    borderRadius: '4px',
  },
  actionBtnGroup: {
    display: 'flex',
    justifyContent: 'center',
    gap: '8px',
  },
  editBtn: {
    padding: '6px 12px',
    fontSize: '12px',
    fontWeight: '600',
    color: '#2563eb',
    backgroundColor: '#eff6ff',
    border: '1px solid #bfdbfe',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  deleteBtn: {
    padding: '6px 12px',
    fontSize: '12px',
    fontWeight: '600',
    color: '#dc2626',
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
    borderRadius: '4px',
    cursor: 'pointer',
  },
};