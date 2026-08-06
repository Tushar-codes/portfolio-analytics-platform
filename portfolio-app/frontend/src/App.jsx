import { useEffect, useState } from 'react';
import CreatePortfolioForm from './components/CreatePortfolioForm';

const API_BASE = 'http://localhost:4000/api';

function App() {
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

  if (loading) return <p>Loading portfolios...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>My Portfolios</h1>
      <CreatePortfolioForm
  onCreated={(newPortfolio) => setPortfolios([...portfolios, newPortfolio])}
/>
      {portfolios.length === 0 ? (
        <p>No portfolios yet.</p>
      ) : (
        <ul>
          {portfolios.map((p) => (
            <li key={p.id}>
              {p.name} — created {new Date(p.createdAt).toLocaleDateString()}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;