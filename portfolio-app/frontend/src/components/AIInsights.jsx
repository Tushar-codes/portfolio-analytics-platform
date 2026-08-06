import { useState } from 'react';
import ReactMarkdown from 'react-markdown';

const API_BASE = import.meta.env.VITE_API_BASE;

function AIInsights({ portfolioId }) {
  const [commentary, setCommentary] = useState(null);
  const [loadingCommentary, setLoadingCommentary] = useState(false);

  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState(null);
  const [loadingAnswer, setLoadingAnswer] = useState(false);

  const [error, setError] = useState(null);

  const generateCommentary = async () => {
    setLoadingCommentary(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/ai/${portfolioId}/commentary`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to generate commentary');
      const data = await res.json();
      setCommentary(data.commentary);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingCommentary(false);
    }
  };

  const askQuestion = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    setLoadingAnswer(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/ai/${portfolioId}/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      });
      if (!res.ok) throw new Error('Failed to get answer');
      const data = await res.json();
      setAnswer(data.answer);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingAnswer(false);
    }
  };

  return (
    <div>
      <h2>AI Insights</h2>

      <div style={{ marginBottom: '1.5rem' }}>
        <button onClick={generateCommentary} disabled={loadingCommentary}>
          {loadingCommentary ? 'Generating…' : 'Generate commentary'}
        </button>
      {commentary && (
          <div className="ai-output">
            <ReactMarkdown>{commentary}</ReactMarkdown>
          </div>
        )}
      </div>

      <form onSubmit={askQuestion}>
        <div className="form-bar">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a question about this portfolio…"
            style={{ flex: 1, minWidth: '260px' }}
          />
          <button type="submit" disabled={loadingAnswer}>
            {loadingAnswer ? 'Thinking…' : 'Ask'}
          </button>
        </div>
      </form>
{answer && (
        <div className="ai-output">
          <ReactMarkdown>{answer}</ReactMarkdown>
        </div>
      )}
      {error && <p className="error-text">{error}</p>}
    </div>
  );
}

export default AIInsights;