const express = require('express');
const router = express.Router();
const prisma = require('../db');

// POST — fetch fresh daily prices from Alpha Vantage and cache them in our DB
router.post('/:ticker/refresh', async (req, res) => {
  try {
    const ticker = req.params.ticker.toUpperCase();
    const apiKey = process.env.ALPHA_VANTAGE_API_KEY;
    const url = `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${ticker}&apikey=${apiKey}`;

    const response = await fetch(url);
    const data = await response.json();

    const series = data['Time Series (Daily)'];
    if (!series) {
      return res.status(502).json({ error: 'Unexpected response from Alpha Vantage', details: data });
    }

    const entries = Object.entries(series);
    for (const [dateStr, values] of entries) {
      const close = parseFloat(values['4. close']);
      const date = new Date(dateStr);
      await prisma.priceHistory.upsert({
        where: { ticker_date: { ticker, date } },
        update: { close },
        create: { ticker, date, close },
      });
    }

    res.json({ ticker, savedCount: entries.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET — read cached prices from our own DB, no external call
router.get('/:ticker', async (req, res) => {
  try {
    const ticker = req.params.ticker.toUpperCase();
    const prices = await prisma.priceHistory.findMany({
      where: { ticker },
      orderBy: { date: 'desc' },
    });
    res.json(prices);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;