const express = require('express');
const router = express.Router();
const prisma = require('../db');

// GET rebalance analysis for a portfolio: current value, drift vs. target, suggested trades
router.get('/:portfolioId', async (req, res) => {
  try {
    const portfolio = await prisma.portfolio.findUnique({
      where: { id: req.params.portfolioId },
      include: { holdings: true },
    });
    if (!portfolio) return res.status(404).json({ error: 'Portfolio not found' });

    // Look up the latest cached price for each holding's ticker
    const holdingsWithPrices = await Promise.all(
      portfolio.holdings.map(async (h) => {
        const latestPrice = await prisma.priceHistory.findFirst({
          where: { ticker: h.ticker },
          orderBy: { date: 'desc' },
        });
        const price = latestPrice ? latestPrice.close : null;
        const currentValue = price !== null ? price * h.shares : null;
        return { ...h, price, currentValue };
      })
    );

    const totalValue = holdingsWithPrices.reduce(
      (sum, h) => sum + (h.currentValue ?? 0),
      0
    );

    const analysis = holdingsWithPrices.map((h) => {
      const currentPct =
        h.currentValue !== null && totalValue > 0
          ? (h.currentValue / totalValue) * 100
          : null;
      const targetPct = h.targetPct ?? null;
      const driftPct =
        currentPct !== null && targetPct !== null ? currentPct - targetPct : null;

      let suggestedShares = null;
      if (targetPct !== null && h.price !== null && totalValue > 0) {
        const targetValue = (targetPct / 100) * totalValue;
        const diffValue = targetValue - (h.currentValue ?? 0);
        suggestedShares = diffValue / h.price;
      }

      return {
        id: h.id,
        ticker: h.ticker,
        shares: h.shares,
        price: h.price,
        currentValue: h.currentValue,
        currentPct,
        targetPct,
        driftPct,
        suggestedShares,
      };
    });

    res.json({
      portfolioId: portfolio.id,
      portfolioName: portfolio.name,
      totalValue,
      holdings: analysis,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;