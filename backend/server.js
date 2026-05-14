require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const session = require('express-session');
const path = require('path');

const botRoutes = require('./routes/botRoutes');
const configRoutes = require('./routes/configRoutes');
const { initSocket } = require('./websocket/socket');
const { setSocketEmitter } = require('./bot/botManager');
const logger = require('./bot/logger');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(compression());
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'super-secret-smpkeeper-key',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 1000 * 60 * 60 * 24 * 7 } // 1 week
}));

// Auth Middleware
const requireAuth = (req, res, next) => {
  if (req.session && req.session.authenticated) {
    return next();
  }
  res.status(401).json({ error: 'Unauthorized' });
};

// Rate limiting for API
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  message: { error: 'Too many requests' }
});
app.use('/api', apiLimiter);

// Serve frontend
app.use(express.static(path.join(__dirname, '../frontend')));

// API Routes - Authentication
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  if (username === 'root' && password === 'Trouser@123') {
    req.session.authenticated = true;
    res.json({ success: true, message: 'Logged in' });
  } else {
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
});

app.get('/api/auth/status', (req, res) => {
  if (req.session && req.session.authenticated) {
    res.json({ authenticated: true });
  } else {
    res.json({ authenticated: false });
  }
});

// API Routes - Protected
app.use('/api/bot', requireAuth, botRoutes);
app.use('/api/config', requireAuth, configRoutes);

// Logs endpoint
app.get('/api/logs', requireAuth, (req, res) => {
  res.json(logger.getRecentLogs());
});

// Fallback to index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Initialize WebSocket
initSocket(io);

// Wire socket emitter into botManager
setSocketEmitter((event, data) => {
  io.emit(event, data);
});

server.listen(PORT, () => {
  logger.info(`SMPKeeper server running on port ${PORT}`);
  logger.info(`Dashboard: http://localhost:${PORT}`);
});

module.exports = { app, server };
