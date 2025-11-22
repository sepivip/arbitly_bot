# Setup New Repository - Step by Step

## Why Create a New Repo?

✅ **Clean separation** - Your bot is separate from the original arbitrage bot  
✅ **Full ownership** - You control everything  
✅ **Remote backup** - Your code is safely backed up  
✅ **Easy sharing** - Can share with others if needed  
✅ **Professional** - Proper project structure  

## Quick Setup (5 minutes)

### Step 1: Create GitHub Repository

1. Go to https://github.com/new
2. Repository name: `solana-mean-reversion-bot` (or your choice)
3. Description: "Mean-reversion trading bot for Solana wrapped BTC tokens"
4. **Make it Private** (recommended for trading bots with sensitive keys)
5. **Don't** initialize with README, .gitignore, or license
6. Click "Create repository"

### Step 2: Update Remote URL

```bash
cd /Users/misha/DEXTrader/jupiter-arbitrage-bot

# Replace YOUR_USERNAME and YOUR_REPO_NAME
git remote set-url origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

# Verify
git remote -v
```

### Step 3: Push Your Checkpoint

```bash
# Push to your new repo
git push -u origin master

# Verify it worked
git log --oneline -1
```

### Step 4: Verify on GitHub

- Go to your new repository on GitHub
- You should see all your files
- Checkpoint commit should be there

## Alternative: Using GitHub CLI (if installed)

```bash
# Create repo and push in one command
gh repo create solana-mean-reversion-bot --private --source=. --remote=origin --push
```

## What Gets Pushed

✅ All source code  
✅ Configuration files  
✅ Documentation  
✅ Checkpoint commit  
✅ All your improvements  

❌ `.env` file (excluded by .gitignore)  
❌ `node_modules/` (excluded)  
❌ Logs (excluded)  

## After Setup

### Update README (Optional)

You might want to update the README to reflect your bot:

```bash
# Edit README.md to add your bot description
```

### Add License (Optional)

```bash
# Add a license file if you want
# MIT, Apache 2.0, or your choice
```

### Protect Main Branch (Recommended)

On GitHub:
1. Go to Settings → Branches
2. Add rule for `master` branch
3. Require pull request reviews (optional)
4. Require status checks (optional)

## Troubleshooting

### If push fails with "permission denied":
```bash
# Check your GitHub credentials
git config --global user.name
git config --global user.email

# You might need to use SSH instead of HTTPS
git remote set-url origin git@github.com:YOUR_USERNAME/YOUR_REPO_NAME.git
```

### If you want to keep original remote:
```bash
# Add your new repo as a different remote
git remote add myrepo https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

# Push to your repo
git push myrepo master
```

## Security Reminders

⚠️ **Never commit `.env` file** - It contains your private key!  
⚠️ **Make repo private** - Trading bots should be private  
⚠️ **Use environment variables** - Never hardcode keys  
⚠️ **Review .gitignore** - Ensure sensitive files are excluded  

## Next Steps

After setting up your repo:

1. ✅ Clone it on your server
2. ✅ Setup `.env` file
3. ✅ Install dependencies: `npm install`
4. ✅ Run bot: `npm run bot` or `pm2 start ecosystem.config.js`

---

**Need help?** The checkpoint is saved locally, so you can always restore it with `git checkout 2ad8367`

