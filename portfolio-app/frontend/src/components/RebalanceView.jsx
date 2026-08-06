import { useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_BASE;

function RebalanceView({ portfolioId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE}/rebalance/${portfolioId}`)
      .then((res) => res.json())
      .then((data) => {
        setData(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [portfolioId]);

  if (loading) return <p>Loading rebalance analysis…</p>;
  if (error) return <p className="error-text">{error}</p>;
  if (!data || data.holdings.length === 0) return null;

  const fmtPct = (n) => (n === null ? '—' : `${n.toFixed(1)}%`);
  const fmtMoney = (n) => (n === null ? '—' : `$${n.toLocaleString(undefined, { maximumFractionDigits: 2 })}`);
  const fmtShares = (n) => (n === null ? '—' : n.toFixed(2));

  return (
    <div>
      <h2>Rebalance Analysis</h2>
      <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
        Total value: {fmtMoney(data.totalValue)}
      </p>
      <table>
        <thead>
          <tr>
            <th>Ticker</th>
            <th>Current %</th>
            <th>Target %</th>
            <th>Drift</th>
            <th>Suggested trade</th>
          </tr>
        </thead>
        <tbody>
          {data.holdings.map((h) => {
            const driftColor =
              h.driftPct === null
                ? 'var(--color-text)'
                : h.driftPct > 0
                ? 'var(--color-negative)'
                : h.driftPct < 0
                ? 'var(--color-positive)'
                : 'var(--color-text)';
            return (
              <tr key={h.id}>
                <td><span className="ticker-badge">{h.ticker}</span></td>
                <td>{fmtPct(h.currentPct)}</td>
                <td>{fmtPct(h.targetPct)}</td>
                <td style={{ color: driftColor }}>
                  {h.driftPct === null ? '—' : `${h.driftPct > 0 ? '+' : ''}${h.driftPct.toFixed(1)}%`}
                </td>
                <td>
                  {h.suggestedShares === null
                    ? '—'
                    : h.suggestedShares > 0
                    ? `Buy ${fmtShares(h.suggestedShares)} sh`
                    : `Sell ${fmtShares(Math.abs(h.suggestedShares))} sh`}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default RebalanceView;