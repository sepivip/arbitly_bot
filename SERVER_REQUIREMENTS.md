# Server Requirements & Setup Guide

## 📋 Server Requirements

### Minimum Requirements
- **CPU:** 1 core (2+ recommended)
- **RAM:** 512MB (1GB+ recommended)
- **Storage:** 10GB (20GB+ recommended)
- **OS:** Linux (Ubuntu 20.04+ recommended)
- **Network:** Stable internet connection
- **Node.js:** v18 or higher

### Recommended Requirements
- **CPU:** 2 cores
- **RAM:** 2GB
- **Storage:** 20GB SSD
- **OS:** Ubuntu 22.04 LTS
- **Uptime:** 99%+ (VPS/cloud server)

---

## 🌐 Where to Get a Server

### Option 1: DigitalOcean (Recommended for Beginners)
**Price:** $6-12/month  
**Link:** https://www.digitalocean.com/

**Pros:**
- Easy to use
- Great documentation
- $200 free credit for new users
- Simple interface

**Setup:**
1. Sign up at digitalocean.com
2. Create Droplet
3. Choose Ubuntu 22.04
4. Select $6/month plan (1GB RAM)
5. Add SSH key or password
6. Create Droplet

---

### Option 2: AWS EC2 (Most Popular)
**Price:** Free tier available, then ~$5-10/month  
**Link:** https://aws.amazon.com/ec2/

**Pros:**
- Free tier (t2.micro) for 12 months
- Very reliable
- Scalable

**Setup:**
1. Sign up at aws.amazon.com
2. Go to EC2 Dashboard
3. Launch Instance
4. Choose Ubuntu Server 22.04
5. Select t2.micro (free tier) or t3.small
6. Configure security group (allow SSH port 22)
7. Create key pair for SSH access
8. Launch instance

---

### Option 3: Linode (Good Value)
**Price:** $5-10/month  
**Link:** https://www.linode.com/

**Pros:**
- Good performance
- Simple pricing
- $100 free credit

**Setup:**
1. Sign up at linode.com
2. Create Linode
3. Choose Ubuntu 22.04
4. Select $5/month plan (1GB RAM)
5. Create Linode

---

### Option 4: Vultr (Fast & Cheap)
**Price:** $2.50-6/month  
**Link:** https://www.vultr.com/

**Pros:**
- Very affordable
- Fast SSD storage
- Multiple locations

**Setup:**
1. Sign up at vultr.com
2. Deploy Server
3. Choose Ubuntu 22.04
4. Select $6/month plan
5. Deploy

---

### Option 5: Hetzner (Best Value in Europe)
**Price:** €4-8/month  
**Link:** https://www.hetzner.com/cloud

**Pros:**
- Excellent value
- Fast (in Europe)
- Good performance

---

## 🚀 Initial Server Setup (Ubuntu)

### Step 1: Connect to Server

```bash
# Using SSH key
ssh root@your-server-ip

# Or using password
ssh root@your-server-ip
# Enter password when prompted
```

**Get your server IP:**
- DigitalOcean: Check Droplets page
- AWS: Check EC2 Instances page
- Linode: Check Linodes page

---

### Step 2: Update System

```bash
# Update package list
apt update

# Upgrade system
apt upgrade -y

# Install essential tools
apt install -y curl wget git build-essential
```

---

### Step 3: Install Node.js

```bash
# Install Node.js 20.x (LTS)
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# Verify installation
node --version  # Should show v20.x.x
npm --version   # Should show 10.x.x
```

---

### Step 4: Install PM2

```bash
# Install PM2 globally
npm install -g pm2

# Verify installation
pm2 --version
```

---

### Step 5: Setup Firewall (Security)

```bash
# Install UFW (firewall)
apt install -y ufw

# Allow SSH
ufw allow 22/tcp

# Allow HTTP/HTTPS (if needed)
ufw allow 80/tcp
ufw allow 443/tcp

# Enable firewall
ufw enable

# Check status
ufw status
```

---

### Step 6: Create Non-Root User (Security Best Practice)

```bash
# Create new user
adduser botuser
# Follow prompts to set password

# Add to sudo group
usermod -aG sudo botuser

# Switch to new user
su - botuser

# Test sudo access
sudo whoami  # Should return "root"
```

---

### Step 7: Setup SSH Key (Optional but Recommended)

**On your local machine:**
```bash
# Generate SSH key (if you don't have one)
ssh-keygen -t ed25519 -C "your_email@example.com"

# Copy public key
cat ~/.ssh/id_ed25519.pub
```

**On server:**
```bash
# Create .ssh directory
mkdir -p ~/.ssh
chmod 700 ~/.ssh

# Add your public key
nano ~/.ssh/authorized_keys
# Paste your public key, save and exit

# Set permissions
chmod 600 ~/.ssh/authorized_keys
```

**Now you can SSH without password:**
```bash
ssh botuser@your-server-ip
```

---

## 📦 Complete Setup Script

Save this as `setup-server.sh` and run it:

```bash
#!/bin/bash
set -e

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🚀 Setting up server for mean-reversion bot"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Update system
echo "📦 Updating system..."
apt update
apt upgrade -y

# Install essentials
echo "📦 Installing essentials..."
apt install -y curl wget git build-essential ufw

# Install Node.js
echo "📦 Installing Node.js..."
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# Install PM2
echo "📦 Installing PM2..."
npm install -g pm2

# Setup firewall
echo "🔒 Setting up firewall..."
ufw allow 22/tcp
ufw --force enable

# Verify installations
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Setup complete!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Node.js version: $(node --version)"
echo "npm version: $(npm --version)"
echo "PM2 version: $(pm2 --version)"
echo ""
echo "Next steps:"
echo "1. Clone your repo: git clone https://github.com/mishafyi/solana-mean-reversion-bot.git"
echo "2. Setup .env file"
echo "3. Run: npm install"
echo "4. Start bot: pm2 start ecosystem.config.js"
echo ""
```

**Run it:**
```bash
chmod +x setup-server.sh
./setup-server.sh
```

---

## 🔧 Quick Setup Commands (Copy-Paste)

```bash
# Update system
apt update && apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# Install PM2
npm install -g pm2

# Setup firewall
ufw allow 22/tcp && ufw --force enable

# Verify
node --version && npm --version && pm2 --version
```

---

## 💰 Cost Comparison

| Provider | Price/Month | RAM | CPU | Storage | Best For |
|----------|-------------|-----|-----|---------|----------|
| DigitalOcean | $6 | 1GB | 1 | 25GB | Beginners |
| AWS EC2 | $0-10 | 1GB | 1 | 20GB | Free tier users |
| Linode | $5 | 1GB | 1 | 25GB | Value seekers |
| Vultr | $6 | 1GB | 1 | 25GB | Budget conscious |
| Hetzner | €4 | 2GB | 1 | 20GB | Europe users |

**Recommendation:** Start with DigitalOcean ($6/month) or AWS free tier

---

## 🔐 Security Checklist

- [ ] Change default SSH port (optional)
- [ ] Disable root login (use sudo user)
- [ ] Setup SSH keys (no password login)
- [ ] Enable firewall (UFW)
- [ ] Keep system updated
- [ ] Use strong passwords
- [ ] Enable fail2ban (optional)

---

## 📊 Server Monitoring

### Check System Resources
```bash
# CPU and memory usage
htop
# Or
top

# Disk usage
df -h

# Network
ifconfig
```

### Monitor Bot Resources
```bash
# PM2 monitoring
pm2 monit

# Check bot memory/CPU
pm2 info mean-reversion-bot
```

---

## 🆘 Troubleshooting

### Can't Connect via SSH
```bash
# Check if SSH is running
sudo systemctl status ssh

# Check firewall
sudo ufw status

# Check if port 22 is open
sudo netstat -tlnp | grep :22
```

### Node.js Not Found
```bash
# Reinstall Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# Check PATH
echo $PATH
which node
```

### Out of Memory
```bash
# Check memory usage
free -h

# Check what's using memory
ps aux --sort=-%mem | head
```

---

## ✅ Verification Checklist

After setup, verify:

```bash
# Node.js installed
node --version  # Should be v18+

# npm installed
npm --version   # Should be v9+

# PM2 installed
pm2 --version   # Should be v5+

# Git installed
git --version   # Should be v2+

# Firewall enabled
ufw status      # Should show "Status: active"
```

---

## 🎯 Next Steps After Server Setup

1. ✅ Clone your repo
2. ✅ Setup .env file
3. ✅ Install dependencies
4. ✅ Test bot (dry-run)
5. ✅ Start with PM2
6. ✅ Setup auto-start

See `SERVER_DEPLOYMENT.md` for detailed deployment steps.

---

## 📚 Additional Resources

- **DigitalOcean Tutorials:** https://www.digitalocean.com/community/tags/ubuntu
- **AWS EC2 Guide:** https://docs.aws.amazon.com/ec2/
- **Ubuntu Server Guide:** https://ubuntu.com/server/docs
- **PM2 Documentation:** https://pm2.keymetrics.io/docs/

---

**Ready to deploy?** Follow `SERVER_DEPLOYMENT.md` after setting up your server!

