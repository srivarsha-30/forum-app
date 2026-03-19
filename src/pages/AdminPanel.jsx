import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { formatDistanceToNow } from 'date-fns';
import { FiTrash2, FiUser, FiFlag, FiMessageSquare, FiShield, FiCheck } from 'react-icons/fi';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const AdminPanel = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('flagged');
  const [flagged, setFlagged] = useState([]);
  const [users, setUsers] = useState([]);
  const [allThreads, setAllThreads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.isAdmin) {
      toast.error('Access denied');
      navigate('/');
      return;
    }
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [threadsRes, usersRes] = await Promise.all([
        API.get('/threads'),
        API.get('/admin/users'),
      ]);
      const allT = threadsRes.data;
      setAllThreads(allT);
      setFlagged(allT.filter(t => t.flagged));
      setUsers(usersRes.data);
    } catch (err) {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteThread = async (id) => {
    if (!window.confirm('Delete this thread?')) return;
    try {
      await API.delete(`/threads/${id}`);
      toast.success('Thread deleted');
      fetchData();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleClearFlag = async (id) => {
    try {
      await API.post(`/threads/${id}/clearflag`);
      toast.success('Flag cleared');
      fetchData();
    } catch {
      toast.error('Failed to clear flag');
    }
  };

  const handleBanUser = async (id) => {
    if (!window.confirm('Ban this user?')) return;
    try {
      await API.put(`/admin/users/${id}/ban`);
      toast.success('User banned');
      fetchData();
    } catch {
      toast.error('Failed to ban user');
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete this user permanently?')) return;
    try {
      await API.delete(`/admin/users/${id}`);
      toast.success('User deleted');
      fetchData();
    } catch {
      toast.error('Failed to delete user');
    }
  };

  const totalReplies = allThreads.reduce((a, t) => a + (t.replies?.length || 0), 0);

  const tabs = [
    { key: 'flagged',  label: 'Flagged Posts', icon: <FiFlag size={14} />,        count: flagged.length },
    { key: 'users',    label: 'Users',          icon: <FiUser size={14} />,        count: users.length },
    { key: 'threads',  label: 'All Threads',    icon: <FiMessageSquare size={14}/>, count: allThreads.length },
  ];

  return (
    <div style={{ maxWidth: '920px', margin: '0 auto', padding: '2rem 1rem' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '2rem' }}>
        <div style={{
          width: '40px', height: '40px', borderRadius: '10px',
          background: '#2e1a1a', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <FiShield size={20} color="var(--danger)" />
        </div>
        <div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Moderation Panel</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            Manage users, threads, and flagged content
          </p>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginBottom: '2rem' }}>
        {[
          { label: 'Total Threads', value: allThreads.length, color: 'var(--accent)' },
          { label: 'Total Replies', value: totalReplies,      color: '#3ecf8e' },
          { label: 'Total Users',   value: users.length,      color: '#b57ff7' },
          { label: 'Flagged Posts', value: flagged.length,    color: 'var(--danger)' },
        ].map((s, i) => (
          <div key={i} style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '10px',
            padding: '1rem',
          }}>
            <p style={{ fontSize: '1.6rem', fontWeight: 700, color: s.color }}>{s.value}</p>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex', gap: '4px',
        borderBottom: '1px solid var(--border)',
        marginBottom: '1.5rem',
      }}>
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '10px 16px', background: 'transparent',
              border: 'none', cursor: 'pointer',
              fontSize: '0.88rem', fontWeight: tab === t.key ? 600 : 400,
              color: tab === t.key ? 'var(--accent)' : 'var(--text-muted)',
              borderBottom: `2px solid ${tab === t.key ? 'var(--accent)' : 'transparent'}`,
              marginBottom: '-1px',
            }}
          >
            {t.icon} {t.label}
            <span style={{
              background: 'var(--bg-secondary)',
              fontSize: '0.72rem', padding: '1px 7px',
              borderRadius: '20px', color: 'var(--text-muted)',
            }}>
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '3rem' }}>Loading...</p>
      ) : (
        <>
          {/* Flagged Posts Tab */}
          {tab === 'flagged' && (
            flagged.length === 0 ? (
              <div style={{
                textAlign: 'center', padding: '3rem',
                background: 'var(--bg-card)', border: '1px solid var(--border)',
                borderRadius: '10px', color: 'var(--text-muted)',
              }}>
                No flagged posts right now
              </div>
            ) : (
              flagged.map((thread) => (
                <div key={thread._id} style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderLeft: '3px solid var(--danger)',
                  borderRadius: '10px',
                  padding: '1.1rem 1.3rem',
                  marginBottom: '10px',
                  display: 'flex', alignItems: 'flex-start', gap: '12px',
                }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '4px' }}>
                      {thread.title}
                    </p>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                      by {thread.author?.username} ·{' '}
                      {formatDistanceToNow(new Date(thread.createdAt), { addSuffix: true })}
                    </p>
                    <p style={{
                      fontSize: '0.85rem', color: 'var(--text-muted)',
                      display: '-webkit-box', WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical', overflow: 'hidden',
                    }}>
                      {thread.content}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                    <button onClick={() => handleClearFlag(thread._id)} style={actionBtn('#1a2a1a', '#3ecf8e')}>
                      <FiCheck size={13} /> Clear
                    </button>
                    <button onClick={() => handleDeleteThread(thread._id)} style={actionBtn('#2e1a1a', 'var(--danger)')}>
                      <FiTrash2 size={13} /> Delete
                    </button>
                  </div>
                </div>
              ))
            )
          )}

          {/* Users Tab */}
          {tab === 'users' && (
            users.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '3rem' }}>
                No users found
              </p>
            ) : (
              users.map((u) => (
                <div key={u._id} style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: '10px',
                  padding: '1rem 1.3rem',
                  marginBottom: '8px',
                  display: 'flex', alignItems: 'center', gap: '12px',
                }}>
                  <div style={{
                    width: '36px', height: '36px', borderRadius: '50%',
                    background: 'var(--bg-secondary)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 700, fontSize: '0.85rem', color: 'var(--accent)',
                    flexShrink: 0,
                  }}>
                    {u.username?.[0]?.toUpperCase()}
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                      {u.username}
                      {u.isAdmin && (
                        <span style={{
                          marginLeft: '8px', fontSize: '0.7rem',
                          background: '#1a1a2e', color: '#4f8ef7',
                          padding: '2px 8px', borderRadius: '20px',
                        }}>
                          Admin
                        </span>
                      )}
                      {u.banned && (
                        <span style={{
                          marginLeft: '8px', fontSize: '0.7rem',
                          background: '#2e1a1a', color: 'var(--danger)',
                          padding: '2px 8px', borderRadius: '20px',
                        }}>
                          Banned
                        </span>
                      )}
                    </p>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{u.email}</p>
                  </div>
                  {!u.isAdmin && (
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button onClick={() => handleBanUser(u._id)} style={actionBtn('#2a1a10', 'var(--warning)')}>
                        Ban
                      </button>
                      <button onClick={() => handleDeleteUser(u._id)} style={actionBtn('#2e1a1a', 'var(--danger)')}>
                        <FiTrash2 size={13} />
                      </button>
                    </div>
                  )}
                </div>
              ))
            )
          )}

          {/* All Threads Tab */}
          {tab === 'threads' && (
            allThreads.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '3rem' }}>
                No threads yet
              </p>
            ) : (
              allThreads.map((thread) => (
                <div key={thread._id} style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: '10px',
                  padding: '1rem 1.3rem',
                  marginBottom: '8px',
                  display: 'flex', alignItems: 'center', gap: '12px',
                }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{
                      fontWeight: 600, fontSize: '0.92rem',
                      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    }}>
                      {thread.title}
                    </p>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      by {thread.author?.username} · {thread.replies?.length || 0} replies ·{' '}
                      {formatDistanceToNow(new Date(thread.createdAt), { addSuffix: true })}
                    </p>
                  </div>
                  <button onClick={() => handleDeleteThread(thread._id)} style={actionBtn('#2e1a1a', 'var(--danger)')}>
                    <FiTrash2 size={13} /> Delete
                  </button>
                </div>
              ))
            )
          )}
        </>
      )}
    </div>
  );
};

const actionBtn = (bg, color) => ({
  display: 'flex', alignItems: 'center', gap: '4px',
  padding: '6px 12px', borderRadius: '6px',
  background: bg, border: `1px solid ${color}`,
  color: color, cursor: 'pointer',
  fontSize: '0.8rem', fontWeight: 500,
  fontFamily: 'inherit',
});

export default AdminPanel;