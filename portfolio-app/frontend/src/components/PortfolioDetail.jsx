import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import AddHoldingForm from './AddHoldingForm';
import RebalanceView from './RebalanceView';
import AIInsights from './AIInsights';

const API_BASE = import.meta.env.VITE_API_BASE;

function PortfolioDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE}/portfolios/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setPortfolio(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [id]);

  const handleDeleteHolding = async (holdingId, ticker) => {
    const confirmed = window.confirm(`Remove ${ticker} from this portfolio?`);
    if (!confirmed) return;

    try {
      const res = await fetch(`${API_BASE}/holdings/${holdingId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete holding');
      setPortfolio({
        ...portfolio,
        holdings: portfolio.holdings.filter((h) => h.id !== holdingId),
      });
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeletePortfolio = async () => {
    const confirmed = window.confirm(`Delete "${portfolio.name}" and all its holdings?`);
    if (!confirmed) return;

    try {
      const res = await fetch(`${API_BASE}/portfolios/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete portfolio');
      navigate('/');
    } catch (err) {
      alert(err.message);
    }
  };

  const handleUpdateTarget = async (holdingId, newTarget) => {
  try {
    const res = await fetch(`${API_BASE}/holdings/${holdingId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetPct: parseFloat(newTarget) }),
    });
    if (!res.ok) throw new Error('Failed to update target');
    const updated = await res.json();
    setPortfolio({
      ...portfolio,
      holdings: portfolio.holdings.map((h) => (h.id === updated.id ? updated : h)),
    });
  } catch (err) {
    alert(err.message);
  }
};
  if (loading) return <div className="page"><p>Loading…</p></div>;
  if (error) return <div className="page"><p className="error-text">{error}</p></div>;
  if (!portfolio) return <div className="page"><p>Portfolio not found.</p></div>;

  return (
    <div className="page">
      <Link className="back-link" to="/">&larr; Back to all portfolios</Link>
      <div className="detail-header">
        <h1>{portfolio.name}</h1>
        <button className="btn-danger" onClick={handleDeletePortfolio}>
          Delete portfolio
        </button>
      </div>

      <AddHoldingForm
        portfolioId={portfolio.id}
        onAdded={(newHolding) =>
          setPortfolio({ ...portfolio, holdings: [...portfolio.holdings, newHolding] })
        }
      />

      <h2>Holdings</h2>
      {portfolio.holdings.length === 0 ? (
        <p className="empty-state">No holdings yet — add one above.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Ticker</th>
              <th>Shares</th>
              <th>Target %</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {portfolio.holdings.map((h) => (
              <tr key={h.id}>
                <td><span className="ticker-badge">{h.ticker}</span></td>
                <td>{h.shares}</td>
                <td>
  <input
    type="number"
    defaultValue={h.targetPct ?? ''}
    placeholder="—"
    onBlur={(e) => {
      if (e.target.value !== '' && parseFloat(e.target.value) !== h.targetPct) {
        handleUpdateTarget(h.id, e.target.value);
      }
    }}
    style={{ width: '70px', padding: '0.35rem 0.5rem' }}
  />
</td>
                <td>
                  <button className="btn-ghost" onClick={() => handleDeleteHolding(h.id, h.ticker)}>
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <RebalanceView portfolioId={portfolio.id} />
      <AIInsights portfolioId={portfolio.id} />
    </div>
  );
}

export default PortfolioDetail;