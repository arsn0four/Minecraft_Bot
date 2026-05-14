const logger = require('./logger');
const { startAntiAfk, stopAntiAfk } = require('./antiAfk');

function attachEvents(bot, config, state, onDisconnect) {
  bot.once('spawn', () => {
    state.online = true;
    state.connectedAt = Date.now();
    logger.conn(`Connected to ${config.host}:${config.port} as ${config.username}`);
    startAntiAfk(bot, config.antiAfkInterval);
  });

  bot.on('death', () => {
    logger.warn('Bot died — respawning...');
    try {
      bot.respawn();
    } catch (e) {
      logger.error(`Respawn error: ${e.message}`);
    }
  });

  bot.on('kicked', (reason) => {
    state.online = false;
    stopAntiAfk();
    let msg = reason;
    try { msg = JSON.parse(reason)?.text || reason; } catch (_) {}
    logger.warn(`Bot was kicked: ${msg}`);
    onDisconnect('kicked');
  });

  bot.on('end', (reason) => {
    state.online = false;
    stopAntiAfk();
    logger.conn(`Connection ended: ${reason}`);
    onDisconnect('end');
  });

  bot.on('error', (err) => {
    logger.error(`Bot error: ${err.message}`);
  });

  bot.on('chat', (username, message) => {
    if (username === bot.username) return;
    logger.info(`<${username}> ${message}`);
  });
}

module.exports = { attachEvents };
