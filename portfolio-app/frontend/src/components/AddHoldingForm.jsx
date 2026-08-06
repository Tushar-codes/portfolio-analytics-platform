import { useState } from 'react';

const API_BASE = import.meta.env.VITE_API_BASE;

function AddHoldingForm({ portfolioId, onAdded }) {
  const [ticker, setTicker] = useState('');
  const [shares, setShares] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!ticker.trim() || !shares) return;

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch(`${API_BASE}/portfolios/${portfolioId}/holdings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticker, shares: parseFloat(shares) }),
      });
      if (!res.ok) throw new Error('Failed to add holding');
      const newHolding = await res.json();

      setTicker('');
      setShares('');
      onAdded(newHolding);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-bar">
        <input
          type="text"
          value={ticker}
          onChange={(e) => setTicker(e.target.value)}
          placeholder="Ticker (e.g. AAPL)"
        />
        <input
          type="number"
          value={shares}
          onChange={(e) => setShares(e.target.value)}
          placeholder="Shares"
        />
        <button type="submit" disabled={submitting}>
          {submitting ? 'Adding…' : 'Add holding'}
        </button>
      </div>
      {error && <p className="error-text">{error}</p>}
    </form>
  );
}

export default AddHoldingForm;