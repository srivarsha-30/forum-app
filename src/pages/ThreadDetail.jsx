import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'react-toastify';
import { FiArrowLeft, FiMessageSquare, FiEye, FiTrash2, FiFlag } from 'react-icons/fi';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const categoryColors = {
  General:    { bg: '#1a2a1a', color: '#3ecf8e' },
  Technology: { bg: '#1a1a2e', color: '#4f8ef7' },
  Education:  { bg: '#2a1a2e', color: '#b57ff7' },
  Help:       { bg: '#2e1a1a', color: '#f77f7f' },
};

const ThreadDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [thread, setThread] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState('');
  const [replying, setReplying] = useState(false);

  useEffect(() => {
    const fetchThread = async () => {
      try {
        const { data } = await API.get(`/threads/${id}`);
        setThread(data);
      } catch (err) {
        toast.error('Thread not found');
        navigate('/forum');
      } finally {
        setLoading(false);
      }
    };
    fetchThread();
  }, [id]);

  const handleReply = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Please login to reply'); return; }
    if (reply.trim().length < 2) { toast.error('Reply is too short'); return; }
    setReplying(true);
    try {
      const { data } = await API.post(`/threads/${id}/reply`, { content: reply });
      setThread(data);
      setReply('');
      toast.success('Reply posted!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post reply');
    } finally {
      setReplying(false);
    }
  };

  const handleDeleteReply = async (replyId) => {
    if (!window.confirm('Delete this reply?')) return;
    try {
      const { data } = await API.delete(`/threads/${id}/reply/${replyId}`);
      setThread(data);
      toast.success('Reply deleted');
    } catch (err) {
      toast.error('Failed to delete reply');
    }
  };

  const handleDeleteThread = async () => {
    if (!window.confirm('Delete this entire thread?')) return;
    try {
      await API.delete(`/threads/${id}`);
      toast.success('Thread deleted');
      navigate('/forum');
    } catch (err) {
      toast.error('Failed to delete thread');
    }
  };

  const handleFlag = async () => {
    try {
      await API.post(`/threads/${id}/flag`);
      toast.success('Thread flagged for review');
    } catch (err) {
      toast.error('Failed to flag thread');
    }
  };

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
      Loading thread...
    </div>
  );

  if (!thread) return null;

  const cat = categoryColors[thread.category] || { bg: '#1a1d27', color: '#7a7f99' };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem 1rem' }}>

      {/* Back */}
      <button
        onClick={() => navigate('/forum')}
        style={{
          display: 'flex', alignItems: 'center', gap: '6px',
          background: 'transparent', border: 'none',
          color: 'var(--text-muted)', cursor: 'pointer',
          fontSize: '0.9rem', marginBottom: '1.5rem', padding: 0,
        }}
      >
        <FiArrowLeft /> Back to Forum
      </button>

      {/* Thread Card */}
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: '12px',
        padding: '1.8rem',
        marginBottom: '1.5rem',
      }}>
        {/* Thread Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
          <span style={{
            fontSize: '0.78rem', padding: '4px 12px',
            borderRadius: '20px', background: cat.bg, color: cat.color, fontWeight: 500,
          }}>
            {thread.category}
          </span>
          <div style={{ display: 'flex', gap: '8px' }}>
            {user && (user._id === thread.author?._id || user.isAdmin) && (
              <button onClick={handleDeleteThread} style={iconBtnStyle} title="Delete thread">
                <FiTrash2 size={15} color="var(--danger)" />
              </button>
            )}
            {user && (
              <button onClick={handleFlag} style={iconBtnStyle} title="Flag thread">
                <FiFlag size={15} color="var(--warning)" />
              </button>
            )}
          </div>
        </div>

        <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '0.8rem', lineHeight: 1.4 }}>
          {thread.title}
        </h1>

        {/* Author row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.2rem' }}>
          <div style={{
            width: '36px', height: '36px', borderRadius: '50%',
            background: 'var(--bg-secondary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: '0.85rem', color: 'var(--accent)',
          }}>
            {thread.author?.username?.[0]?.toUpperCase() || 'U'}
          </div>
          <div>
            <p style={{ fontSize: '0.9rem', fontWeight: 600 }}>{thread.author?.username}</p>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {formatDistanceToNow(new Date(thread.createdAt), { addSuffix: true })}
            </p>
          </div>
        </div>

        {/* Divider */}
        <div style={{ borderTop: '1px solid var(--border)', margin: '1rem 0' }} />

        {/* Content */}
        <p style={{ color: 'var(--text-primary)', lineHeight: 1.8, fontSize: '0.95rem', whiteSpace: 'pre-wrap' }}>
          {thread.content}
        </p>

        {/* Stats */}
        <div style={{ display: 'flex', gap: '16px', marginTop: '1.5rem' }}>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <FiMessageSquare size={13} /> {thread.replies?.length || 0} replies
          </span>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <FiEye size={13} /> {thread.views || 0} views
          </span>
        </div>
      </div>

      {/* Replies Section */}
      <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', color: 'var(--text-muted)' }}>
        {thread.replies?.length || 0} Replies
      </h3>

      {thread.replies?.length === 0 && (
        <div style={{
          textAlign: 'center', padding: '2.5rem',
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: '10px', color: 'var(--text-muted)',
          marginBottom: '1.5rem', fontSize: '0.9rem',
        }}>
          No replies yet. Be the first to respond!
        </div>
      )}

      {thread.replies?.map((r, index) => (
        <div
          key={r._id || index}
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '10px',
            padding: '1.2rem 1.4rem',
            marginBottom: '10px',
            display: 'flex',
            gap: '12px',
          }}
        >
          {/* Avatar */}
          <div style={{
            width: '34px', height: '34px', borderRadius: '50%',
            background: 'var(--bg-secondary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: '0.8rem', color: 'var(--accent)',
            flexShrink: 0, marginTop: '2px',
          }}>
            {r.author?.username?.[0]?.toUpperCase() || 'U'}
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <div>
                <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{r.author?.username}</span>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginLeft: '8px' }}>
                  {formatDistanceToNow(new Date(r.createdAt), { addSuffix: true })}
                </span>
              </div>
              {user && (user._id === r.author?._id || user.isAdmin) && (
                <button
                  onClick={() => handleDeleteReply(r._id)}
                  style={{ ...iconBtnStyle, padding: '4px' }}
                  title="Delete reply"
                >
                  <FiTrash2 size={13} color="var(--danger)" />
                </button>
              )}
            </div>
            <p style={{ color: 'var(--text-primary)', fontSize: '0.92rem', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
              {r.content}
            </p>
          </div>
        </div>
      ))}

      {/* Reply Box */}
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: '12px',
        padding: '1.5rem',
        marginTop: '1.5rem',
      }}>
        <h4 style={{ marginBottom: '1rem', fontSize: '0.95rem', fontWeight: 600 }}>
          {user ? 'Post a reply' : 'Login to reply'}
        </h4>

        {user ? (
          <form onSubmit={handleReply}>
            <textarea
              placeholder="Write your reply here..."
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              rows={4}
              style={{
                width: '100%',
                padding: '10px 14px',
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                color: 'var(--text-primary)',
                fontSize: '0.93rem',
                outline: 'none',
                resize: 'vertical',
                fontFamily: 'inherit',
                lineHeight: 1.6,
                marginBottom: '1rem',
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="submit"
                disabled={replying}
                style={{
                  padding: '9px 22px', borderRadius: '8px',
                  background: 'var(--accent)', border: 'none',
                  color: '#fff', fontWeight: 600,
                  cursor: replying ? 'not-allowed' : 'pointer',
                  fontSize: '0.92rem', opacity: replying ? 0.7 : 1,
                }}
              >
                {replying ? 'Posting...' : 'Post Reply'}
              </button>
            </div>
          </form>
        ) : (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Please{' '}
            <a href="/login" style={{ color: 'var(--accent)', textDecoration: 'none' }}>login</a>
            {' '}to join the discussion.
          </p>
        )}
      </div>
    </div>
  );
};

const iconBtnStyle = {
  background: 'transparent',
  border: 'none',
  cursor: 'pointer',
  padding: '6px',
  borderRadius: '6px',
  display: 'flex',
  alignItems: 'center',
};

export default ThreadDetail;