import { useNavigate, Link } from 'react-router-dom';

export default function Dashboard() {
  const navigate = useNavigate();
  const userEmail = localStorage.getItem('userEmail') || 'User';
  const userName = localStorage.getItem('userName') || '';

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userName');
    navigate('/login');
  };

  return (
    <div style={styles.container}>
      <header style={styles.navbar}>
        <div style={styles.logoGroup}>
          <span style={styles.logoIcon}>🛡️</span>
          <span style={styles.logoText}>AuthApp</span>
        </div>
        <div style={styles.navActions}>
          <Link to="/requests" style={styles.navLink}>
            My Requests
          </Link>
          <button onClick={handleLogout} style={styles.logoutBtn}>
            Logout
          </button>
        </div>
      </header>

      <main style={styles.content}>
        <div style={styles.welcomeCard}>
          <div style={styles.badge}>Authenticated Session</div>
          <h1 style={styles.heading}>
            Welcome back{userName ? `, ${userName}` : ''}!
          </h1>
          <p style={styles.text}>
            Logged in as: <strong style={styles.highlight}>{userEmail}</strong>
          </p>

          <div style={styles.actionCard}>
            <h3>Service Request Management</h3>
            <p style={styles.actionDesc}>
              Create, view, update, and manage your private service requests with secure JWT authorization.
            </p>
            <button onClick={() => navigate('/requests')} style={styles.primaryBtn}>
              Go to My Service Requests →
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
    display: 'flex',
    flexDirection: 'column',
  },
  navbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 32px',
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e2e8f0',
  },
  logoGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  logoIcon: {
    fontSize: '20px',
  },
  logoText: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#0f172a',
  },
  navActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  navLink: {
    textDecoration: 'none',
    color: '#2563eb',
    fontWeight: '600',
    fontSize: '14px',
  },
  logoutBtn: {
    padding: '8px 16px',
    fontSize: '13px',
    fontWeight: '600',
    color: '#dc2626',
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  content: {
    maxWidth: '800px',
    margin: '40px auto',
    padding: '0 20px',
    width: '100%',
  },
  welcomeCard: {
    backgroundColor: '#ffffff',
    padding: '36px',
    borderRadius: '16px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
    textAlign: 'center',
    border: '1px solid #e2e8f0',
  },
  badge: {
    display: 'inline-block',
    padding: '4px 12px',
    fontSize: '12px',
    fontWeight: '600',
    color: '#166534',
    backgroundColor: '#f0fdf4',
    borderRadius: '20px',
    border: '1px solid #bbf7d0',
    marginBottom: '16px',
  },
  heading: {
    margin: '0 0 12px 0',
    fontSize: '28px',
    fontWeight: '700',
    color: '#0f172a',
  },
  text: {
    margin: '0 0 28px 0',
    fontSize: '15px',
    color: '#475569',
  },
  highlight: {
    color: '#2563eb',
  },
  actionCard: {
    backgroundColor: '#f8fafc',
    padding: '24px',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
    marginTop: '16px',
  },
  actionDesc: {
    margin: '8px 0 16px 0',
    fontSize: '14px',
    color: '#64748b',
  },
  primaryBtn: {
    padding: '12px 24px',
    fontSize: '14px',
    fontWeight: '600',
    color: '#ffffff',
    backgroundColor: '#2563eb',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
  },
};