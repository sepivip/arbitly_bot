# Server Deployment Guide - Quick Start

## 🚀 Deploy Bot on Server (Step by Step)

### Prerequisites
- Server with Node.js installed (v18+)
- SSH access to server
- GitHub account (to clone repo)

---

## Step 1: Clone Repository on Server

```bash
# SSH into your server
ssh user@your-server.com

# Clone your repo
git clone https://github.com/mishafyi/solana-mean-reversion-bot.git
cd solana-mean-reversion-bot

# Or checkout the checkpoint if needed
git checkout v1.0.0-mvp-checkpoint
```

---

## Step 2: Install Dependencies

```bash
# Install Node.js dependencies
npm install

# Install PM2 globally (process manager)
npm install -g pm2
```

---

## Step 3: Setup Environment

```bash
# Copy example env file
cp .env.example .env

# Edit .env file with your credentials
nano .env
# Or use: vi .env
```

**Required in `.env`:**
```env
PRIVATE_KEY=your_base58_private_key_here
MAINNET_RPC=https://your-solana-rpc-url
```

---

## Step 4: Verify Configuration

```bash
# Validate config file
npm run validate-config

# Check wallet balance
npm run check-balance
```

---

## Step 5: Test in Dry-Run Mode First

```bash
# Test without real swaps
npm run bot:dry-run

# Let it run for a few minutes to verify it works
# Press Ctrl+C to stop
```

---

## Step 6: Launch with PM2 (Background)

```bash
# Start bot in background with PM2
pm2 start ecosystem.config.js

# Or start manually:
pm2 start npm --name "mean-reversion-bot" -- run bot
```

---

## Step 7: Monitor Bot

```bash
# View logs (real-time)
pm2 logs mean-reversion-bot

# View last 100 lines
pm2 logs mean-reversion-bot --lines 100

# Monitor (dashboard)
pm2 monit

# Check status
pm2 status

# View detailed info
pm2 info mean-reversion-bot
```

---

## Step 8: Setup Auto-Start on Reboot

```bash
# Save PM2 configuration
pm2 save

# Generate startup script
pm2 startup

# Follow the instructions it prints (usually involves running a sudo command)
# Example: sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u youruser --hp /home/youruser
```

---

## Common Commands

### Start/Stop/Restart
```bash
pm2 start mean-reversion-bot      # Start
pm2 stop mean-reversion-bot       # Stop
pm2 restart mean-reversion-bot    # Restart
pm2 delete mean-reversion-bot     # Remove from PM2
```

### Logs
```bash
pm2 logs mean-reversion-bot                    # All logs
pm2 logs mean-reversion-bot --err             # Errors only
pm2 logs mean-reversion-bot --lines 50        # Last 50 lines
pm2 flush mean-reversion-bot                  # Clear logs
```

### Monitoring
```bash
pm2 status                     # Quick status
pm2 monit                      # Real-time dashboard
pm2 list                       # List all processes
```

---

## Update Bot (After Code Changes)

```bash
# Pull latest changes
cd solana-mean-reversion-bot
git pull origin master

# Install new dependencies (if any)
npm install

# Restart bot
pm2 restart mean-reversion-bot
```

---

## Switch to Different Checkpoint

```bash
# Stop bot first
pm2 stop mean-reversion-bot

# Checkout checkpoint
git checkout v1.0.0-mvp-checkpoint

# Restart
pm2 restart mean-reversion-bot
```

---

## Troubleshooting

### Bot Not Starting
```bash
# Check PM2 logs
pm2 logs mean-reversion-bot --err

# Check if process is running
pm2 status

# Try running manually to see errors
npm run bot
```

### Bot Stopped Unexpectedly
```bash
# Check logs for errors
pm2 logs mean-reversion-bot --lines 100

# Check system resources
pm2 monit

# Restart bot
pm2 restart mean-reversion-bot
```

### Can't Connect to RPC
```bash
# Test RPC connection
npm run sanity

# Check if RPC URL is correct in .env
cat .env | grep MAINNET_RPC
```

### Out of Memory
```bash
# Check memory usage
pm2 monit

# Restart to free memory
pm2 restart mean-reversion-bot

# Or increase memory limit in ecosystem.config.js
# max_memory_restart: "1G"
```

---

## Security Best Practices

1. **Protect .env file**
   ```bash
   chmod 600 .env
   ```

2. **Use firewall**
   ```bash
   # Only allow SSH (port 22)
   sudo ufw allow 22
   sudo ufw enable
   ```

3. **Keep dependencies updated**
   ```bash
   npm audit
   npm audit fix
   ```

4. **Monitor logs regularly**
   ```bash
   # Set up log rotation
   pm2 install pm2-logrotate
   pm2 set pm2-logrotate:max_size 10M
   ```

---

## Quick Reference

**Start bot:**
```bash
pm2 start ecosystem.config.js
```

**View logs:**
```bash
pm2 logs mean-reversion-bot
```

**Stop bot:**
```bash
pm2 stop mean-reversion-bot
```

**Restart bot:**
```bash
pm2 restart mean-reversion-bot
```

**Check status:**
```bash
pm2 status
```

---

## Example Deployment Session

```bash
# 1. Connect to server
ssh user@server.com

# 2. Clone repo
git clone https://github.com/mishafyi/solana-mean-reversion-bot.git
cd solana-mean-reversion-bot

# 3. Install dependencies
npm install
npm install -g pm2

# 4. Setup environment
cp .env.example .env
nano .env  # Add PRIVATE_KEY and MAINNET_RPC

# 5. Test
npm run validate-config
npm run check-balance
npm run bot:dry-run  # Test for a few minutes

# 6. Start in background
pm2 start ecosystem.config.js

# 7. Setup auto-start
pm2 save
pm2 startup  # Follow instructions

# 8. Monitor
pm2 logs mean-reversion-bot
```

---

**Your bot is now running in the background and will auto-start on server reboot!** 🎉

