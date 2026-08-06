const express = require('express');
const router = express.Router();
const prisma = require('../db');

// GET one holding, with its transactions
router.get('/:id', async (req, res) => {
  try {
    const holding = await prisma.holding.findUnique({
      where: { id: req.params.id },
      include: { transactions: true },
    });
    if (!holding) return res.status(404).json({ error: 'Holding not found' });
    res.json(holding);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH update a holding (shares and/or targetPct)
router.patch('/:id', async (req, res) => {
  try {
    const { shares, targetPct } = req.body;
    const data = {};
    if (shares !== undefined) data.shares = shares;
    if (targetPct !== undefined) data.targetPct = targetPct;

    if (Object.keys(data).length === 0) {
      return res.status(400).json({ error: 'Provide shares and/or targetPct to update' });
    }

    const holding = await prisma.holding.update({
      where: { id: req.params.id },
      data,
    });
    res.json(holding);
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Holding not found' });
    }
    res.status(500).json({ error: err.message });
  }
});

// DELETE a holding
router.delete('/:id', async (req, res) => {
  try {
    await prisma.holding.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Holding not found' });
    }
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;