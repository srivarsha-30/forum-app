import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { FiMessageSquare, FiUsers, FiTrendingUp, FiArrowRight } from 'react-icons/fi';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const categoryColors = {
  General:    { bg: '#1a2a1a', color: '#3ecf8e' },
  Technology: { bg: '#1a1a2e', color: '#4f8ef7' },
  Education:  { bg: '#2a1a2e', color: '#b57ff7' },
  Help:       { bg: '#2e1a1a', color: '#f77f7f' },
};

const Home = () => {
  const { user } = useAuth();
  const [threads, setThreads] = useState([]);
  const [stats, setStats] = useState({ threads: 0, users: 0, replies: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await API.get('/threads');
        setThreads(data.slice(0, 5));
        const totalReplies = data.reduce((acc, t) => acc + (t.replies?.length || 0), 0);
        setStats({ threads: data.length, replies: totalReplies, users: '—' });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: 'calc(100vh - 60px)' }}>

      {/* Hero */}
      <div style={{
        background: 'linear-gradient(135deg, #0f1117 0%, #1a1d27 50%, #0f1117 100%)',
        borderBottom: '1px solid var(--border)',
        padding: '5rem 1rem',
        textAlign: 'center',
      }}>
        <div style={{
          display: 'inline-block',
          background: '#1a1a2e',
          color: '#4f8ef7',
          fontSize: '0.78rem',
          fontWeight: 600,
          padding: '5px 14px',
          borderRadius: '20px',
          border: '1px solid #2a2a4e',
          marginBottom: '1.5rem',
          letterSpacing: '0.05em',
        }}>
          OPEN DISCUSSION PLATFORM
        </div>

        <h1 style={{
          fontSize: 'clamp(2rem, 5vw, 3.2rem)',
          fontWeight: 800,
          lineHeight: 1.2,
          marginBottom: '1.2rem',
          maxWidth: '700px',
          margin: '0 auto 1.2rem',
        }}>
          Where great{' '}
          <span style={{
            background: 'linear-gradient(90deg, #4f8ef7, #b57ff7)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            conversations
          </span>{' '}
          happen
        </h1>

        <p style={{
          color: 'var(--text-muted)',
          fontSize: '1.05rem',
          maxWidth: '520px',
          margin: '0 auto 2.5rem',
          lineHeight: 1.7,
        }}>
          Ask questions, share knowledge, and connect with a community that loves to learn and discuss.
        </p>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/forum" style={{
            background: 'var(--accent)', color: '#fff',
            padding: '12px 28px', borderRadius: '8px',
            textDecoration: 'none', fontWeight: 600, fontSize: '0.95rem',
            display: 'flex', alignItems: 'center', gap: '6px',
          }}>
            Browse Threads <FiArrowRight />
          </Link>
          {!user && (
            <Link to="/register" style={{
              background: 'transparent', color: 'var(--text-primary)',
              padding: '12px 28px', borderRadius: '8px',
              textDecoration: 'none', fontWeight: 600, fontSize: '0.95rem',
              border: '1px solid var(--border)',
            }}>
              Join for Free
            </Link>
          )}
          {user && (
            <Link to="/create" style={{
              background: 'transparent', color: 'var(--text-primary)',
              padding: '12px 28px', borderRadius: '8px',
              textDecoration: 'none', fontWeight: 600, fontSize: '0.95rem',
              border: '1px solid var(--border)',
            }}>
              + New Thread
            </Link>
          )}
        </div>
      </div>

      {/* Stats Bar */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        gap: '0',
        borderBottom: '1px solid var(--border)',
        background: 'var(--bg-secondary)',
      }}>
        {[
          { icon: <FiMessageSquare />, value: stats.threads, label: 'Threads' },
          { icon: <FiTrendingUp />,    value: stats.replies, label: 'Replies' },
          { icon: <FiUsers />,         value: stats.users,   label: 'Members' },
        ].map((s, i) => (
          <div key={i} style={{
            flex: 1, maxWidth: '200px',
            padding: '1.2rem 1rem',
            textAlign: 'center',
            borderRight: i < 2 ? '1px solid var(--border)' : 'none',
          }}>
            <div style={{ color: 'var(--accent)', marginBottom: '4px', fontSize: '1.1rem' }}>{s.icon}</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>{s.value}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Recent Threads */}
      <div style={{ maxWidth: '860px', margin: '0 auto', padding: '3rem 1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Recent Discussions</h2>
          <Link to="/forum" style={{
            color: 'var(--accent)', textDecoration: 'none',
            fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '4px',
          }}>
            View all <FiArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '3rem' }}>
            Loading...
          </p>
        ) : threads.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '3rem',
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            color: 'var(--text-muted)',
          }}>
            <p style={{ marginBottom: '1rem' }}>No threads yet. Be the first!</p>
            <Link to="/create" style={{
              background: 'var(--accent)', color: '#fff',
              padding: '9px 20px', borderRadius: '8px',
              textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem',
            }}>
              Create First Thread
            </Link>
          </div>
        ) : (
          threads.map((thread) => {
            const cat = categoryColors[thread.category] || { bg: '#1a1d27', color: '#7a7f99' };
            return (
              <Link
                to={`/thread/${thread._id}`}
                key={thread._id}
                style={{ textDecoration: 'none' }}
              >
                <div
                  style={{
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border)',
                    borderRadius: '10px',
                    padding: '1.1rem 1.3rem',
                    marginBottom: '10px',
                    display: 'flex',
                    gap: '14px',
                    alignItems: 'flex-start',
                    transition: 'border-color 0.2s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                >
                  {/* Avatar */}
                  <div style={{
                    width: '38px', height: '38px', borderRadius: '50%',
                    background: 'var(--bg-secondary)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 700, fontSize: '0.85rem', color: 'var(--accent)',
                    flexShrink: 0,
                  }}>
                    {thread.author?.username?.[0]?.toUpperCase() || 'U'}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h3 style={{
                      fontSize: '0.97rem', fontWeight: 600,
                      color: 'var(--text-primary)', marginBottom: '3px',
                      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    }}>
                      {thread.title}
                    </h3>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                      by {thread.author?.username || 'Unknown'} ·{' '}
                      {formatDistanceToNow(new Date(thread.createdAt), { addSuffix: true })}
                    </p>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                      <span style={{
                        fontSize: '0.75rem', padding: '2px 9px',
                        borderRadius: '20px', background: cat.bg, color: cat.color, fontWeight: 500,
                      }}>
                        {thread.category}
                      </span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                        <FiMessageSquare size={12} /> {thread.replies?.length || 0}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })
        )}
      </div>

      {/* CTA Banner */}
      {!user && (
        <div style={{
          background: 'var(--bg-secondary)',
          borderTop: '1px solid var(--border)',
          padding: '3.5rem 1rem',
          textAlign: 'center',
        }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.8rem' }}>
            Ready to join the discussion?
          </h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.95rem' }}>
            Create a free account and start sharing your knowledge today.
          </p>
          <Link to="/register" style={{
            background: 'var(--accent)', color: '#fff',
            padding: '12px 32px', borderRadius: '8px',
            textDecoration: 'none', fontWeight: 600, fontSize: '0.95rem',
          }}>
            Get Started Free
          </Link>
        </div>
      )}

    </div>
  );
};

export default Home;