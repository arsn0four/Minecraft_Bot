module.exports = {
  apps: [
    {
      name: 'smpkeeper',
      script: './backend/server.js',
      cwd: './',
      watch: false,
      max_memory_restart: '300M',
      env: {
        NODE_ENV: 'production',
        PORT: 3000
      },
      error_file: './logs/pm2-error.log',
      out_file: './logs/pm2-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
      restart_delay: 5000,
      max_restarts: 20,
      autorestart: true
    }
  ]
};
