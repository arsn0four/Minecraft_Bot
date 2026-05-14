const express = require('express');
const router = express.Router();
const { startBot, stopBot, restartBot, performAction, chat, getStatus } = require('../bot/botManager');

router.post('/start', (req, res) => {
  const result = startBot();
  res.json(result);
});

router.post('/stop', (req, res) => {
  const result = stopBot();
  res.json(result);
});

router.post('/restart', (req, res) => {
  const result = restartBot();
  res.json(result);
});

router.get('/status', (req, res) => {
  res.json(getStatus());
});

router.post('/action', (req, res) => {
  const { action } = req.body;
  if (!action) {
    return res.status(400).json({ success: false, message: 'Action required' });
  }
  const result = performAction(action);
  res.json(result);
});

router.post('/chat', (req, res) => {
  const { message } = req.body;
  if (!message) {
    return res.status(400).json({ success: false, message: 'Message required' });
  }
  const result = chat(message);
  res.json(result);
});

module.exports = router;
