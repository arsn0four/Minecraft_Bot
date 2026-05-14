const logger = require('./logger');

let afkInterval = null;
let rotateInterval = null;

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function startAntiAfk(bot, intervalMs) {
  stopAntiAfk();

  logger.info(`Anti-AFK started (interval: ${intervalMs}ms)`);

  // Jump every intervalMs
  afkInterval = setInterval(() => {
    if (!bot || !bot.entity) return;
    try {
      bot.setControlState('jump', true);
      setTimeout(() => {
        if (bot && bot.entity) bot.setControlState('jump', false);
      }, 250);
      logger.info('Anti-AFK: jumped');
    } catch (e) {
      logger.warn(`Anti-AFK jump error: ${e.message}`);
    }
  }, intervalMs);

  // Random rotation every 45–65 seconds
  const scheduleRotation = () => {
    const delay = randomBetween(45000, 65000);
    rotateInterval = setTimeout(() => {
      if (!bot || !bot.entity) return;
      try {
        const yaw = bot.entity.yaw + (Math.random() - 0.5) * 1.2;
        const pitch = (Math.random() - 0.5) * 0.5;
        bot.look(yaw, pitch, false);
        logger.info('Anti-AFK: rotated camera');
      } catch (e) {
        logger.warn(`Anti-AFK rotate error: ${e.message}`);
      }
      scheduleRotation();
    }, delay);
  };
  scheduleRotation();

  // Occasional brief forward movement
  const scheduleMove = () => {
    const delay = randomBetween(60000, 120000);
    setTimeout(() => {
      if (!bot || !bot.entity) return;
      try {
        bot.setControlState('forward', true);
        setTimeout(() => {
          if (bot && bot.entity) bot.setControlState('forward', false);
        }, randomBetween(400, 900));
        logger.info('Anti-AFK: moved briefly');
      } catch (e) {
        logger.warn(`Anti-AFK move error: ${e.message}`);
      }
      scheduleMove();
    }, delay);
  };
  scheduleMove();
}

function stopAntiAfk() {
  if (afkInterval) {
    clearInterval(afkInterval);
    afkInterval = null;
  }
  if (rotateInterval) {
    clearTimeout(rotateInterval);
    rotateInterval = null;
  }
}

module.exports = { startAntiAfk, stopAntiAfk };
