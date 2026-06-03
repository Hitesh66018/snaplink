const express = require('express');
const router = express.Router();
const { nanoid } = require('nanoid');
const Url = require('../models/Url');

const BASE_URL = process.env.BASE_URL || 'http://localhost:5000';

// ── POST /api/url/shorten ─────────────────────────────────────────────────────
// Create a new short URL
router.post('/shorten', async (req, res) => {
  const { originalUrl, alias } = req.body;

  if (!originalUrl) {
    return res.status(400).json({ error: 'originalUrl is required.' });
  }

  // Validate URL format
  try { new URL(originalUrl); }
  catch { return res.status(400).json({ error: 'Invalid URL format.' }); }

  const shortCode = alias || nanoid(6);

  // Check if alias already taken
  const existing = await Url.findOne({ shortCode });
  if (existing) {
    return res.status(409).json({ error: 'That alias is already taken. Try another.' });
  }

  try {
    const shortUrl = `${BASE_URL}/${shortCode}`;
    const url = await Url.create({ originalUrl, shortCode, shortUrl });
    res.status(201).json(url);
  } catch (err) {
    res.status(500).json({ error: 'Server error. Please try again.' });
  }
});

// ── GET /api/url/all ──────────────────────────────────────────────────────────
// Get all URLs (for dashboard)
router.get('/all', async (req, res) => {
  try {
    const urls = await Url.find().sort({ createdAt: -1 });
    res.json(urls);
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch URLs.' });
  }
});

// ── GET /api/url/:id ──────────────────────────────────────────────────────────
// Get a single URL by MongoDB ID
router.get('/:id', async (req, res) => {
  try {
    const url = await Url.findById(req.params.id);
    if (!url) return res.status(404).json({ error: 'Not found.' });
    res.json(url);
  } catch {
    res.status(400).json({ error: 'Invalid ID.' });
  }
});

// ── DELETE /api/url/:id ───────────────────────────────────────────────────────
// Delete a URL by MongoDB ID
router.delete('/:id', async (req, res) => {
  try {
    const url = await Url.findByIdAndDelete(req.params.id);
    if (!url) return res.status(404).json({ error: 'Not found.' });
    res.json({ message: 'Deleted successfully.' });
  } catch {
    res.status(400).json({ error: 'Invalid ID.' });
  }
});

// ── GET /:code (redirect) — add this in server.js or a separate route ─────────
// Track click and redirect
router.get('/redirect/:code', async (req, res) => {
  try {
    const url = await Url.findOneAndUpdate(
      { shortCode: req.params.code },
      { $inc: { clicks: 1 } },
      { new: true }
    );
    if (!url) return res.status(404).json({ error: 'Short URL not found.' });
    res.redirect(url.originalUrl);
  } catch {
    res.status(500).json({ error: 'Server error.' });
  }
});

module.exports = router;
