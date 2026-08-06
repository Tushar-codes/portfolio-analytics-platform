const express = require('express');
const router = express.Router();
const prisma = require('../db');
const Anthropic = require('@anthropic-ai/sdk');

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// Shared helper: build a compact data summary to hand to the model
async function getPortfolioContext(portfolioId) {
  const portfolio = await prisma.portfolio.findUnique({
    where: { id: portfolioId },
    include: { holdings: true },
  });
  if (!portfolio) return null;

  const holdingsWithPrices = await Promise.all(
    portfolio.holdings.map(async (h) => {
      const latestPrice = await prisma.priceHistory.findFirst({
        where: { ticker: h.ticker },
        orderBy: { date: 'desc' },
      });
      const price = latestPrice ? latestPrice.close : null;
      const currentValue = price !== null ? price * h.shares : null;
      return { ticker: h.ticker, shares: h.shares, targetPct: h.targetPct, price, currentValue };
    })
  );

  const totalValue = holdingsWithPrices.reduce((sum, h) => sum + (h.currentValue ?? 0), 0);
  return { name: portfolio.name, totalValue, holdings: holdingsWithPrices };
}

// POST generate a client-facing commentary letter
router.post('/:portfolioId/commentary', async (req, res) => {
  try {
    const context = await getPortfolioContext(req.params.portfolioId);
    if (!context) return res.status(404).json({ error: 'Portfolio not found' });

    const prompt = `You are a portfolio analyst writing a brief client commentary letter.

Portfolio: ${context.name}
Total value: $${context.totalValue.toFixed(2)}

Holdings:
${context.holdings.map(h =>
  `- ${h.ticker}: ${h.shares} shares, price $${h.price ?? 'unknown'}, value $${h.currentValue?.toFixed(2) ?? 'unknown'}, target allocation ${h.targetPct ?? 'not set'}%`
).join('\n')}

Write a short (3-4 paragraph) client-facing commentary summarizing the portfolio's current composition, noting any significant concentration or allocation drift, in a professional, measured tone. Do not give investment advice or make return predictions.`;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-5',
      max_tokens: 700,
      messages: [{ role: 'user', content: prompt }],
    });

    const commentary = message.content
      .filter((block) => block.type === 'text')
      .map((block) => block.text)
      .join('\n');

    res.json({ commentary });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST ask a natural-language question about the portfolio
router.post('/:portfolioId/ask', async (req, res) => {
  try {
    const { question } = req.body;
    if (!question) return res.status(400).json({ error: 'question is required' });

    const context = await getPortfolioContext(req.params.portfolioId);
    if (!context) return res.status(404).json({ error: 'Portfolio not found' });

    const prompt = `You are answering a question about the following investment portfolio. Only use the data given below — do not invent figures.

Portfolio: ${context.name}
Total value: $${context.totalValue.toFixed(2)}

Holdings:
${context.holdings.map(h =>
  `- ${h.ticker}: ${h.shares} shares, price $${h.price ?? 'unknown'}, value $${h.currentValue?.toFixed(2) ?? 'unknown'}, target allocation ${h.targetPct ?? 'not set'}%`
).join('\n')}

Question: ${question}

Answer concisely, in plain language, using only the data above.`;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-5',
      max_tokens: 400,
      messages: [{ role: 'user', content: prompt }],
    });

    const answer = message.content
      .filter((block) => block.type === 'text')
      .map((block) => block.text)
      .join('\n');

    res.json({ answer });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;