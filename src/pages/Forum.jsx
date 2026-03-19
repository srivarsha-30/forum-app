import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { FiMessageSquare, FiEye, FiSearch } from 'react-icons/fi';
import API from '../api/axios';

const categoryColors = {
  General:    { bg: '#1a2a1a', color: '#3ecf8e' },
  Technology: { bg: '#1a1a2e', color: '#4f8ef7' },
  Education:  { bg: '#2a1a2e', color: '#b57ff7' },
  Help:       { bg: '#2e1a1a', color: '#f77f7f' },
};

const Forum = () => {
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const fetchThreads = async () => {
      try {
        const { data } = await API.get('/threads');
        setThreads(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchThreads();
  }, []);

  const categories = ['All', 'General', 'Technology', 'Education', 'Help'];

  const filtered = threads.filter((t) => {
    const matchSearch = t.title.toLowerCase().includes(search.toLowerCase());
    const matchCategory = filter === 'All' || t.category === filter;
    return matchSearch && matchCategory;
  });

  return (
    <div style={{ maxWidth: '860px', margin: '0 auto', padding: '2rem 1rem' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 700 }}>Discussions</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>
            Browse and join conversations
          </p>
        </div>
        <Link to="/create" style={{
          background: 'var(--accent)', color: '#fff',
          padding: '9px 18px', borderRadius: '8px',
          textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem'
        }}>
          + New Thread
        </Link>
      </div>

      {/* Search */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '10px',
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: '8px', padding: '10px 14px', marginBottom: '1rem'
      }}>
        <FiSearch style={{ color: 'var(--text-muted)' }} />
        <input
          type="text"
          placeholder="Search threads..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            background: 'transparent', border: 'none',
            color: 'var(--text-primary)', fontSize: '0.95rem',
            outline: 'none', width: '100%'
          }}
        />
      </div>

      {/* Category Filter */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            style={{
              padding: '6px 14px', borderRadius: '20px', fontSize: '0.85rem',
              cursor: 'pointer', fontWeight: filter === cat ? 600 : 400,
              background: filter === cat ? 'var(--accent)' : 'var(--bg-card)',
              color: filter === cat ? '#fff' : 'var(--text-muted)',
              border: `1px solid ${filter === cat ? 'var(--accent)' : 'var(--border)'}`,
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Thread List */}
      {loading ? (
        <p style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '3rem' }}>
          Loading threads...
        </p>
      ) : filtered.length === 0 ? (
        <p style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '3rem' }}>
          No threads found.
        </p>
      ) : (
        filtered.map((thread) => {
          const cat = categoryColors[thread.category] || { bg: '#1a1d27', color: '#7a7f99' };
          return (
            <Link
              to={`/thread/${thread._id}`}
              key={thread._id}
              style={{ textDecoration: 'none' }}
            >
              <div style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: '10px',
                padding: '1.1rem 1.3rem',
                marginBottom: '10px',
                transition: 'border-color 0.2s',
              }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
              >
                {/* Top row */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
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

                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '3px' }}>
                      {thread.title}
                    </h3>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      by {thread.author?.username || 'Unknown'} ·{' '}
                      {formatDistanceToNow(new Date(thread.createdAt), { addSuffix: true })}
                    </p>
                  </div>
                </div>

                {/* Body preview */}
                <p style={{
                  color: 'var(--text-muted)', fontSize: '0.88rem',
                  lineHeight: 1.6, margin: '10px 0',
                  display: '-webkit-box', WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical', overflow: 'hidden'
                }}>
                  {thread.content}
                </p>

                {/* Footer */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <span style={{
                    fontSize: '0.78rem', padding: '3px 10px',
                    borderRadius: '20px', background: cat.bg, color: cat.color,
                    fontWeight: 500
                  }}>
                    {thread.category}
                  </span>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <FiMessageSquare size={13} /> {thread.replies?.length || 0} replies
                  </span>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <FiEye size={13} /> {thread.views || 0} views
                  </span>
                </div>
              </div>
            </Link>
          );
        })
      )}
    </div>
  );
};

export default Forum;