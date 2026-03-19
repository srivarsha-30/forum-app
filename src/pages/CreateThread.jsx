import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiArrowLeft } from 'react-icons/fi';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const categories = ['General', 'Technology', 'Education', 'Help'];

const CreateThread = () => {
  const [form, setForm] = useState({ title: '', content: '', category: 'General' });
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    navigate('/login');
    return null;
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.title.trim().length < 5) {
      toast.error('Title must be at least 5 characters');
      return;
    }
    if (form.content.trim().length < 10) {
      toast.error('Content must be at least 10 characters');
      return;
    }
    setLoading(true);
    try {
      const { data } = await API.post('/threads', form);
      toast.success('Thread created!');
      navigate(`/thread/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create thread');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '720px', margin: '0 auto', padding: '2rem 1rem' }}>

      {/* Back button */}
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

      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: '12px',
        padding: '2rem',
      }}>
        <h2 style={{ fontSize: '1.4rem', marginBottom: '0.3rem' }}>Create a new thread</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '2rem' }}>
          Start a discussion with the community
        </p>

        <form onSubmit={handleSubmit}>

          {/* Title */}
          <div style={{ marginBottom: '1.3rem' }}>
            <label style={labelStyle}>Thread Title</label>
            <input
              type="text"
              name="title"
              placeholder="Ask a question or start a discussion..."
              value={form.title}
              onChange={handleChange}
              required
              maxLength={120}
              style={inputStyle}
            />
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '5px', textAlign: 'right' }}>
              {form.title.length}/120
            </p>
          </div>

          {/* Category */}
          <div style={{ marginBottom: '1.3rem' }}>
            <label style={labelStyle}>Category</label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {categories.map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setForm({ ...form, category: cat })}
                  style={{
                    padding: '7px 16px', borderRadius: '20px',
                    fontSize: '0.85rem', cursor: 'pointer',
                    fontWeight: form.category === cat ? 600 : 400,
                    background: form.category === cat ? 'var(--accent)' : 'var(--bg-secondary)',
                    color: form.category === cat ? '#fff' : 'var(--text-muted)',
                    border: `1px solid ${form.category === cat ? 'var(--accent)' : 'var(--border)'}`,
                    transition: 'all 0.15s',
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div style={{ marginBottom: '2rem' }}>
            <label style={labelStyle}>Content</label>
            <textarea
              name="content"
              placeholder="Describe your topic in detail. The more context you give, the better responses you'll get..."
              value={form.content}
              onChange={handleChange}
              required
              rows={8}
              style={{
                ...inputStyle,
                resize: 'vertical',
                lineHeight: '1.6',
                minHeight: '180px',
              }}
            />
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '5px' }}>
              {form.content.length} characters
            </p>
          </div>

          {/* Buttons */}
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={() => navigate('/forum')}
              style={{
                padding: '10px 20px', borderRadius: '8px',
                background: 'transparent', border: '1px solid var(--border)',
                color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.95rem',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: '10px 24px', borderRadius: '8px',
                background: 'var(--accent)', border: 'none',
                color: '#fff', fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer',
                fontSize: '0.95rem', opacity: loading ? 0.7 : 1,
              }}
            >
              {loading ? 'Posting...' : 'Post Thread'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

const labelStyle = {
  display: 'block',
  marginBottom: '8px',
  fontSize: '0.85rem',
  color: 'var(--text-muted)',
};

const inputStyle = {
  width: '100%',
  padding: '10px 14px',
  background: 'var(--bg-secondary)',
  border: '1px solid var(--border)',
  borderRadius: '8px',
  color: 'var(--text-primary)',
  fontSize: '0.95rem',
  outline: 'none',
  fontFamily: 'inherit',
};

export default CreateThread;