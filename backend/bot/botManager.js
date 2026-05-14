const mineflayer = require('mineflayer');
const logger = require('./logger');
const { attachEvents } = require('./events');
const { stopAntiAfk } = require('./antiAfk');
const path = require('path');
const fs = require('fs');

const CONFIG_PATH = path.join(__dirname, '../config/config.json');

const state = {
  online: false,
  bot: null,
  connectedAt: null,
  reconnectTimer: null,
  reconnecting: false,
  stopped: false // manually stopped — don't auto-reconnect
};

let socketEmitter = null;

function setSocketEmitter(fn) {
  socketEmitter = fn;
}

function emitStatus() {
  if (!socketEmitter) return;
  socketEmitter('status', getStatus());
}

function getConfig() {
  try {
    return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  } catch (e) {
    logger.error(`Failed to read config: ${e.message}`);
    return null;
  }
}

function getStatus() {
  const cfg = getConfig();
  return {
    online: state.online,
    reconnecting: state.reconnecting,
    username: cfg?.username || '—',
    server: cfg ? `${cfg.host}:${cfg.port}` : '—',
    uptime: state.connectedAt ? Math.floor((Date.now() - state.connectedAt) / 1000) : 0,
    ping: state.bot?.player?.ping ?? null
  };
}

function createBot() {
  const cfg = getConfig();
  if (!cfg) {
    logger.error('Cannot start bot: invalid config');
    return;
  }

  state.stopped = false;
  state.reconnecting = false;

  logger.info(`Connecting to ${cfg.host}:${cfg.port} as ${cfg.username}...`);

  let botOptions = {
    host: cfg.host,
    port: cfg.port,
    username: cfg.username,
    auth: 'offline',
    hideErrors: false
  };

  if (cfg.version) botOptions.version = cfg.version;

  let bot;
  try {
    bot = mineflayer.createBot(botOptions);
  } catch (e) {
    logger.error(`Failed to create bot: ${e.message}`);
    scheduleReconnect(cfg.reconnectDelay);
    return;
  }

  state.bot = bot;
  emitStatus();

  attachEvents(bot, cfg, state, (reason) => {
    state.bot = null;
    emitStatus();
    if (!state.stopped) {
      scheduleReconnect(cfg.reconnectDelay);
    }
  });

  // Emit status updates every 5s while connected
  const statusTick = setInterval(() => {
    if (!state.bot) { clearInterval(statusTick); return; }
    emitStatus();
  }, 5000);
}

function scheduleReconnect(delay) {
  if (state.stopped) return;
  state.reconnecting = true;
  emitStatus();
  logger.info(`Reconnecting in ${delay / 1000}s...`);

  state.reconnectTimer = setTimeout(() => {
    state.reconnecting = false;
    if (!state.stopped) createBot();
  }, delay);
}

function startBot() {
  if (state.bot) {
    logger.warn('Bot is already running');
    return { success: false, message: 'Bot is already running' };
  }
  if (state.reconnectTimer) {
    clearTimeout(state.reconnectTimer);
    state.reconnectTimer = null;
  }
  createBot();
  return { success: true, message: 'Bot starting...' };
}

function stopBot() {
  state.stopped = true;
  state.reconnecting = false;

  if (state.reconnectTimer) {
    clearTimeout(state.reconnectTimer);
    state.reconnectTimer = null;
  }

  stopAntiAfk();

  if (state.bot) {
    try {
      state.bot.quit('Stopped by dashboard');
    } catch (_) {}
    state.bot = null;
  }

  state.online = false;
  emitStatus();
  logger.info('Bot stopped by user');
  return { success: true, message: 'Bot stopped' };
}

function restartBot() {
  logger.info('Restarting bot...');
  stopBot();
  setTimeout(() => startBot(), 1500);
  return { success: true, message: 'Bot restarting...' };
}

function performAction(action) {
  if (!state.bot || !state.bot.entity) {
    return { success: false, message: 'Bot is not connected' };
  }
  
  try {
    switch(action) {
      case 'sit':
        state.bot.setControlState('sneak', true);
        logger.info('Action: Bot is sitting (sneaking)');
        break;
      case 'stand':
        state.bot.setControlState('sneak', false);
        logger.info('Action: Bot is standing');
        break;
      case 'jump':
        state.bot.setControlState('jump', true);
        setTimeout(() => {
          if (state.bot && state.bot.entity) state.bot.setControlState('jump', false);
        }, 500);
        logger.info('Action: Bot jumped');
        break;
      case 'swing':
        state.bot.swingArm();
        logger.info('Action: Bot swung arm');
        break;
      case 'drop':
        const item = state.bot.inventory.items()[0];
        if (item) {
          state.bot.tossStack(item);
          logger.info(`Action: Bot dropped ${item.name}`);
        } else {
          logger.info('Action: Inventory empty, nothing to drop');
          return { success: false, message: 'Inventory empty' };
        }
        break;
      default:
        return { success: false, message: 'Unknown action' };
    }
    return { success: true, message: `Action ${action} executed` };
  } catch (e) {
    logger.error(`Failed to perform action ${action}: ${e.message}`);
    return { success: false, message: 'Error executing action' };
  }
}

function chat(message) {
  if (!state.bot || !state.bot.entity) {
    return { success: false, message: 'Bot is not connected' };
  }
  try {
    state.bot.chat(message);
    logger.info(`Action: Bot said/commanded: ${message}`);
    return { success: true, message: 'Message sent' };
  } catch (e) {
    logger.error(`Failed to send message: ${e.message}`);
    return { success: false, message: 'Error sending message' };
  }
}

module.exports = {
  startBot,
  stopBot,
  restartBot,
  performAction,
  chat,
  getStatus,
  setSocketEmitter
};
