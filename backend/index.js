// ===== Kaaze Pulse Backend - AI API Server =====
// Node.js + Express backend for AI features
// Never exposes API keys to frontend

require('dotenv').config();
const express = require('express');
const cors = require('cors');

const aiRoutes = require('./routes/ai');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type'],
}));
app.use(express.json({ limit: '10mb' }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Kaaze Pulse AI Backend',
    version: '1.0.0',
    aiConfigured: !!process.env.OPENAI_API_KEY,
  });
});

// AI Routes
app.use('/api/ai', aiRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server Error:', err.message);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message,
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Kaaze Pulse Backend running on port ${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/health`);
  console.log(`   AI API: http://localhost:${PORT}/api/ai`);
  console.log(`   AI Key: ${process.env.OPENAI_API_KEY ? '✅ Configured' : '❌ Not set (offline mode only)'}`);
  console.log('');
});

module.exports = app;
