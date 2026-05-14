const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.join(__dirname, '../config/config.json');

function validateConfig(cfg) {
  const errors = [];

  if (!cfg.host || typeof cfg.host !== 'string' || cfg.host.trim().length === 0) {
    errors.push('Invalid host');
  }

  const port = parseInt(cfg.port);
  if (isNaN(port) || port < 1 || port > 65535) {
    errors.push('Port must be between 1 and 65535');
  }

  if (!cfg.username || typeof cfg.username !== 'string' || cfg.username.trim().length < 3) {
    errors.push('Username must be at least 3 characters');
  }

  const reconnectDelay = parseInt(cfg.reconnectDelay);
  if (isNaN(reconnectDelay) || reconnectDelay < 1000) {
    errors.push('Reconnect delay must be at least 1000ms');
  }

  const antiAfkInterval = parseInt(cfg.antiAfkInterval);
  if (isNaN(antiAfkInterval) || antiAfkInterval < 5000) {
    errors.push('Anti-AFK interval must be at least 5000ms');
  }

  return errors;
}

router.get('/', (req, res) => {
  try {
    const cfg = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
    res.json(cfg);
  } catch (e) {
    res.status(500).json({ error: 'Failed to read config' });
  }
});

router.post('/', (req, res) => {
  const { host, port, username, version, reconnectDelay, antiAfkInterval } = req.body;

  const newCfg = {
    host: String(host || '').trim(),
    port: parseInt(port) || 25565,
    username: String(username || '').trim(),
    version: version === 'auto' || !version ? false : String(version).trim(),
    reconnectDelay: parseInt(reconnectDelay) || 10000,
    antiAfkInterval: parseInt(antiAfkInterval) || 30000
  };

  const errors = validateConfig(newCfg);
  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  try {
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(newCfg, null, 2));
    res.json({ success: true, message: 'Config saved. Restart bot to apply.' });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Failed to save config' });
  }
});

module.exports = router;
