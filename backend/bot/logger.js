const fs = require('fs');
const path = require('path');

const LOG_DIR = path.join(__dirname, '../../logs');
const LOG_FILE = path.join(LOG_DIR, 'bot.log');

// Ensure logs directory exists
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

let socketEmitter = null;
const logBuffer = []; // Keep last 200 logs in memory
const MAX_BUFFER = 200;

function setSocketEmitter(emitFn) {
  socketEmitter = emitFn;
}

function formatTimestamp() {
  return new Date().toISOString().replace('T', ' ').slice(0, 19);
}

function log(level, message) {
  const entry = {
    time: formatTimestamp(),
    level,
    message
  };

  const line = `[${entry.time}] [${level}] ${message}`;

  // Console output
  console.log(line);

  // File output (append)
  fs.appendFile(LOG_FILE, line + '\n', () => {});

  // Memory buffer
  logBuffer.push(entry);
  if (logBuffer.length > MAX_BUFFER) logBuffer.shift();

  // Real-time socket emit
  if (socketEmitter) {
    socketEmitter('log', entry);
  }
}

function getRecentLogs() {
  return [...logBuffer];
}

module.exports = {
  info: (msg) => log('INFO', msg),
  warn: (msg) => log('WARNING', msg),
  error: (msg) => log('ERROR', msg),
  conn: (msg) => log('CONNECTION', msg),
  setSocketEmitter,
  getRecentLogs
};
