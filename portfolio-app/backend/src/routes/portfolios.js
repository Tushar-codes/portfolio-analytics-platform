const express = require('express');
const router = express.Router();
const prisma = require('../db');

// GET all portfolios, with their holdings
router.get('/', async (req, res) => {
  try {
    const portfolios = await prisma.portfolio.findMany({
      include: { holdings: true },
    });
    res.json(portfolios);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET one portfolio, with holdings AND each holding's transactions
router.get('/:id', async (req, res) => {
  try {
    const portfolio = await prisma.portfolio.findUnique({
      where: { id: req.params.id },
      include: { holdings: { include: { transactions: true } } },
    });
    if (!portfolio) return res.status(404).json({ error: 'Portfolio not found' });
    res.json(portfolio);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create a new portfolio
router.post('/', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: 'name is required' });
    const portfolio = await prisma.portfolio.create({ data: { name } });
    res.status(201).json(portfolio);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST add a holding to a portfolio
router.post('/:id/holdings', async (req, res) => {
  try {
    const { ticker, shares, targetPct } = req.body;
    if (!ticker || !shares) {
      return res.status(400).json({ error: 'ticker and shares are required' });
    }
    const holding = await prisma.holding.create({
      data: {
        portfolioId: req.params.id,
        ticker: ticker.toUpperCase(),
        shares,
        targetPct,
      },
    });
    res.status(201).json(holding);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE a portfolio
router.delete('/:id', async (req, res) => {
  try {
    await prisma.portfolio.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;