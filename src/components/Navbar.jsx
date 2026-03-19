import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={{
      background: 'var(--bg-secondary)',
      borderBottom: '1px solid var(--border)',
      padding: '0 2rem',
      height: '60px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
    }}>
      <Link to="/" style={{ color: 'var(--accent)', fontWeight: 700, fontSize: '1.2rem', textDecoration: 'none' }}>
        ForumSpace
      </Link>
      <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
        <Link to="/forum" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Threads</Link>
        {user ? (
          <>
            <Link to="/create" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>+ New</Link>
            {user.isAdmin && <Link to="/admin" style={{ color: 'var(--warning)', textDecoration: 'none' }}>Admin</Link>}
            <button onClick={handleLogout} style={{
              background: 'transparent', border: '1px solid var(--border)',
              color: 'var(--text-muted)', padding: '6px 14px',
              borderRadius: '6px', cursor: 'pointer'
            }}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Login</Link>
            <Link to="/register" style={{
              background: 'var(--accent)', color: '#fff',
              padding: '6px 16px', borderRadius: '6px', textDecoration: 'none', fontWeight: 500
            }}>Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
