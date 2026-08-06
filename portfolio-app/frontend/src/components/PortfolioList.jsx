import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CreatePortfolioForm from './CreatePortfolioForm';

const API_BASE = import.meta.env.VITE_API_BASE;

function PortfolioList() {
  const [portfolios, setPortfolios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE}/portfolios`)
      .then((res) => res.json())
      .then((data) => {
        setPortfolios(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const handleDelete = async (id, name) => {
    const confirmed = window.confirm(`Delete "${name}"? This can't be undone.`);
    if (!confirmed) return;

    try {
      const res = await fetch(`${API_BASE}/portfolios/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete portfolio');
      setPortfolios(portfolios.filter((p) => p.id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div className="page"><p>Loading portfolios…</p></div>;
  if (error) return <div className="page"><p className="error-text">{error}</p></div>;

  return (
    <div className="page">
      <h1>My Portfolios</h1>
      <CreatePortfolioForm
        onCreated={(newPortfolio) => setPortfolios([...portfolios, newPortfolio])}
      />
      {portfolios.length === 0 ? (
        <p className="empty-state">No portfolios yet — create your first one above.</p>
      ) : (
        portfolios.map((p) => (
          <div className="portfolio-row" key={p.id}>
            <div>
              <Link to={`/portfolios/${p.id}`}>{p.name}</Link>
              <span className="meta">created {new Date(p.createdAt).toLocaleDateString()}</span>
            </div>
            <button className="btn-danger" onClick={() => handleDelete(p.id, p.name)}>
              Delete
            </button>
          </div>
        ))
      )}
    </div>
  );
}

export default PortfolioList;