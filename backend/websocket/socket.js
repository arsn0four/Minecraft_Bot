const logger = require('../bot/logger');
const { getStatus } = require('../bot/botManager');

function initSocket(io) {
  // Wire logger to emit via socket
  logger.setSocketEmitter((event, data) => {
    io.emit(event, data);
  });

  io.on('connection', (socket) => {
    logger.info(`Dashboard connected: ${socket.id}`);

    // Send current status + recent logs on connect
    socket.emit('status', getStatus());
    const recentLogs = logger.getRecentLogs();
    recentLogs.forEach((entry) => socket.emit('log', entry));

    socket.on('disconnect', () => {
      logger.info(`Dashboard disconnected: ${socket.id}`);
    });
  });
}

module.exports = { initSocket };
