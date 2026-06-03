const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// ── Middleware ───────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── Database ─────────────────────────────────────────────────────────────────
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB error:', err));

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/url', require('./routes/url'));

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'SnapLink API is running 🚀' });
});

// ── Redirect short URL ────────────────────────────────────────────────────────
const Url = require('./models/Url');
app.get('/:code', async (req, res) => {
  try {
    const url = await Url.findOneAndUpdate(
      { shortCode: req.params.code },
      { $inc: { clicks: 1 } },
      { new: true }
    );
    if (!url) return res.status(404).send('Short URL not found.');
    res.redirect(url.originalUrl);
  } catch (err) {
    res.status(500).send('Server error.');
  }
});

// ── Start ─────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));