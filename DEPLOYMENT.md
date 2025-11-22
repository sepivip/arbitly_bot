# Running the Bot in the Background

This guide covers several methods to run the mean-reversion bot in the background on a server.

## Option 1: PM2 (Recommended for Production)

PM2 is a production process manager for Node.js applications with built-in load balancer, auto-restart, and monitoring.

### Installation

```bash
npm install -g pm2
```

### Basic Usage

```bash
# Start the bot
pm2 start npm --name "mean-reversion-bot" -- run bot

# Or using the ecosystem file (recommended)
pm2 start ecosystem.config.js

# View logs
pm2 logs mean-reversion-bot

# Monitor
pm2 monit

# Stop the bot
pm2 stop mean-reversion-bot

# Restart the bot
pm2 restart mean-reversion-bot

# Delete from PM2
pm2 delete mean-reversion-bot

# Save PM2 configuration
pm2 save

# Setup PM2 to start on system boot
pm2 startup
# Follow the instructions it prints
```

### PM2 Commands Cheat Sheet

```bash
pm2 list                    # List all processes
pm2 status                  # Show process status
pm2 logs                    # Show all logs
pm2 logs mean-reversion-bot # Show logs for specific app
pm2 restart all             # Restart all processes
pm2 stop all                # Stop all processes
pm2 delete all              # Delete all processes
pm2 save                    # Save current process list
pm2 resurrect               # Restore saved processes
```

## Option 2: Screen (Simple Terminal Multiplexer)

Screen allows you to detach from a terminal session and reconnect later.

### Installation

```bash
# Ubuntu/Debian
sudo apt-get install screen

# macOS
brew install screen
```

### Usage

```bash
# Start a new screen session
screen -S bot

# Inside screen, start the bot
cd /path/to/jupiter-arbitrage-bot
npm run bot

# Detach from screen: Press Ctrl+A, then D

# Reattach to screen
screen -r bot

# List all screen sessions
screen -ls

# Kill a screen session
screen -X -S bot quit
```

## Option 3: Tmux (Modern Terminal Multiplexer)

Tmux is similar to screen but more feature-rich.

### Installation

```bash
# Ubuntu/Debian
sudo apt-get install tmux

# macOS
brew install tmux
```

### Usage

```bash
# Start a new tmux session
tmux new -s bot

# Inside tmux, start the bot
cd /path/to/jupiter-arbitrage-bot
npm run bot

# Detach from tmux: Press Ctrl+B, then D

# Reattach to tmux
tmux attach -t bot

# List all tmux sessions
tmux ls

# Kill a tmux session
tmux kill-session -t bot
```

## Option 4: Nohup (Simple Background Process)

Nohup runs a command immune to hangups, with output redirected to a file.

### Usage

```bash
cd /path/to/jupiter-arbitrage-bot

# Run in background with output redirected
nohup npm run bot > bot.log 2>&1 &

# View logs
tail -f bot.log

# Find the process
ps aux | grep "npm run bot"

# Kill the process
kill <PID>
```

## Option 5: Systemd Service (Linux Servers)

For production Linux servers, systemd provides the most robust solution.

### Create Service File

Create `/etc/systemd/system/mean-reversion-bot.service`:

```ini
[Unit]
Description=Mean Reversion Trading Bot
After=network.target

[Service]
Type=simple
User=your-username
WorkingDirectory=/path/to/jupiter-arbitrage-bot
Environment="NODE_ENV=production"
Environment="DRY_RUN=false"
ExecStart=/usr/bin/npm run bot
Restart=always
RestartSec=10
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
```

### Usage

```bash
# Reload systemd
sudo systemctl daemon-reload

# Start the service
sudo systemctl start mean-reversion-bot

# Stop the service
sudo systemctl stop mean-reversion-bot

# Enable on boot
sudo systemctl enable mean-reversion-bot

# View logs
sudo journalctl -u mean-reversion-bot -f

# Check status
sudo systemctl status mean-reversion-bot
```

## Option 6: Docker (Containerized)

For containerized deployments.

### Create Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

CMD ["npm", "run", "bot"]
```

### Create docker-compose.yml

```yaml
version: '3.8'

services:
  bot:
    build: .
    container_name: mean-reversion-bot
    restart: unless-stopped
    env_file:
      - .env
    volumes:
      - ./logs:/app/logs
      - ./config:/app/config
```

### Usage

```bash
# Build and start
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

## Recommended Setup for Production

1. **Use PM2** for process management
2. **Setup log rotation** to prevent disk space issues
3. **Monitor the bot** with PM2's built-in monitoring
4. **Setup alerts** for critical errors
5. **Use environment variables** for configuration
6. **Enable auto-restart** on crashes

### PM2 Production Setup Example

```bash
# Install PM2
npm install -g pm2

# Create logs directory
mkdir -p logs

# Start with ecosystem config
pm2 start ecosystem.config.js

# Save PM2 configuration
pm2 save

# Setup startup script
pm2 startup
# Follow instructions to enable on boot

# Monitor
pm2 monit
```

## Monitoring and Maintenance

### Check Bot Status

```bash
# With PM2
pm2 status

# With systemd
sudo systemctl status mean-reversion-bot

# Check if process is running
ps aux | grep "main-mean-reversion"
```

### View Logs

```bash
# PM2 logs
pm2 logs mean-reversion-bot --lines 100

# Systemd logs
sudo journalctl -u mean-reversion-bot -n 100 -f

# Direct log file
tail -f logs/out.log
```

### Restart After Code Changes

```bash
# PM2
pm2 restart mean-reversion-bot

# Systemd
sudo systemctl restart mean-reversion-bot

# Docker
docker-compose restart
```

## Security Considerations

1. **Protect your `.env` file** - Never commit it to git
2. **Use a dedicated user** - Don't run as root
3. **Limit file permissions** - `chmod 600 .env`
4. **Monitor for suspicious activity** - Check logs regularly
5. **Use firewall rules** - Only allow necessary ports
6. **Keep dependencies updated** - `npm audit` regularly

## Troubleshooting

### Bot stops unexpectedly

```bash
# Check PM2 logs
pm2 logs mean-reversion-bot --err

# Check system resources
pm2 monit

# Check for memory leaks
pm2 info mean-reversion-bot
```

### Bot not starting

```bash
# Check if port is in use
lsof -i :PORT

# Check environment variables
pm2 env mean-reversion-bot

# Test manually
npm run bot
```

### High memory usage

```bash
# Restart the bot
pm2 restart mean-reversion-bot

# Check memory limits in ecosystem.config.js
# Adjust max_memory_restart if needed
```

