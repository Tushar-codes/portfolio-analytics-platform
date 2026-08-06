import { Routes, Route } from 'react-router-dom';
import PortfolioList from './components/PortfolioList';
import PortfolioDetail from './components/PortfolioDetail';

function App() {
  return (
    <>
      <div className="top-bar">
        <span className="brand">Portfolio / Terminal</span>
      </div>
      <Routes>
        <Route path="/" element={<PortfolioList />} />
        <Route path="/portfolios/:id" element={<PortfolioDetail />} />
      </Routes>
    </>
  );
}

export default App;