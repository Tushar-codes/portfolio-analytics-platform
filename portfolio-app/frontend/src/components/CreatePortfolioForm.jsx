import { useState } from 'react';

const API_BASE = 'http://localhost:4000/api';

function CreatePortfolioForm({ onCreated }) {
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch(`${API_BASE}/portfolios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      if (!res.ok) throw new Error('Failed to create portfolio');
      const newPortfolio = await res.json();

      setName('');
      onCreated(newPortfolio);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ margin: '1rem 0' }}>
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Portfolio name"
        style={{ padding: '0.5rem', marginRight: '0.5rem' }}
      />
      <button type="submit" disabled={submitting}>
        {submitting ? 'Creating...' : 'Create Portfolio'}
      </button>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </form>
  );
}

export default CreatePortfolioForm;