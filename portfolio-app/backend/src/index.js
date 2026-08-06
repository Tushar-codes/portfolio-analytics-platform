require('dotenv').config();
const express = require('express');
const cors = require('cors');
const portfoliosRouter = require('./routes/portfolios');
const holdingsRouter = require('./routes/holdings');
const pricesRouter = require('./routes/prices');
const rebalanceRouter = require('./routes/rebalance');
const aiRouter = require('./routes/ai');
const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/portfolios', portfoliosRouter);
app.use('/api/holdings', holdingsRouter);
app.use('/api/prices', pricesRouter);
app.use('/api/rebalance', rebalanceRouter);
app.use('/api/ai', aiRouter);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});