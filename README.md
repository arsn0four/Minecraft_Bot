# SMPKeeper — 24/7 Minecraft AFK Bot

A lightweight self-hosted Minecraft bot that keeps your server alive 24/7, with a real-time web dashboard.

---

## Features

- **Auto-reconnect** — retries indefinitely after disconnects
- **Anti-AFK** — randomized jump, rotation & movement
- **Auto-respawn** — instantly respawns on death
- **Live dashboard** — real-time status, logs, controls via WebSocket
- **Config editor** — change server/bot settings from the browser
- **PM2 ready** — survives crashes, auto-restarts on boot
- **ARM compatible** — works on Oracle Cloud Free Tier

---

## Quick Start

### 1. Clone & install

```bash
git clone https://github.com/yourname/smpkeeper
cd smpkeeper/backend
npm install
```

### 2. Configure

Edit `backend/config/config.json`:

```json
{
  "host": "your.server.ip",
  "port": 25565,
  "username": "AFK_Bot",
  "version": false,
  "reconnectDelay": 10000,
  "antiAfkInterval": 30000
}
```

Or use the dashboard after starting.

### 3. Run

```bash
node backend/server.js
# Dashboard → http://localhost:3000
```

---

## Oracle Cloud / VPS Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y
sudo apt install nodejs npm nginx -y

# Install PM2
npm install -g pm2

# Start with PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### Nginx reverse proxy

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }
}
```

```bash
sudo nginx -t && sudo systemctl reload nginx
```

---

## Docker

```bash
docker build -t smpkeeper .
docker run -d -p 3000:3000 --name smpkeeper smpkeeper
```

---

## API Reference

| Method | Endpoint           | Description        |
|--------|--------------------|--------------------|
| GET    | /api/bot/status    | Get bot status     |
| POST   | /api/bot/start     | Start bot          |
| POST   | /api/bot/stop      | Stop bot           |
| POST   | /api/bot/restart   | Restart bot        |
| GET    | /api/config        | Get config         |
| POST   | /api/config        | Update config      |
| GET    | /api/logs          | Get recent logs    |

---

## Environment Variables

| Variable | Default | Description          |
|----------|---------|----------------------|
| PORT     | 3000    | Dashboard port       |

Create a `.env` file in the project root:

```
PORT=3000
```

---

## Troubleshooting

**Bot connects then immediately disconnects**
→ Check if the server is in online mode and your username is a valid Mojang account. Use a premium account or set the server to offline mode.

**Anti-AFK not working**
→ Some servers detect bot movement patterns. Increase `antiAfkInterval` to 60000+.

**Dashboard not loading**
→ Ensure port 3000 is open in your VPS firewall:
```bash
sudo ufw allow 3000
```

**PM2 not persisting after reboot**
→ Run `pm2 startup` and follow the printed command.

---

## Project Structure

```
smpkeeper/
├── backend/
│   ├── bot/
│   │   ├── botManager.js   # Core bot lifecycle
│   │   ├── antiAfk.js      # Anti-AFK behaviors
│   │   ├── events.js       # Bot event handlers
│   │   └── logger.js       # Logging + socket emit
│   ├── routes/
│   │   ├── botRoutes.js    # /api/bot/*
│   │   └── configRoutes.js # /api/config
│   ├── websocket/
│   │   └── socket.js       # Socket.IO setup
│   ├── config/
│   │   └── config.json     # Bot configuration
│   └── server.js           # Express entry point
├── frontend/
│   └── index.html          # Single-page dashboard
├── logs/                   # Auto-created log files
├── ecosystem.config.js     # PM2 config
├── Dockerfile
└── README.md
```

---

## Planned Features (V2)

- Multi-bot support
- Discord integration
- Login / authentication
- Uptime graphs & statistics
- Plugin system

## Made By: Arslan Sajjad# MineCraft_Bot
