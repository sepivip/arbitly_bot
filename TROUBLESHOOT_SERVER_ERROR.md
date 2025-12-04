# Troubleshooting Server Error (500)

## Current Status

The bot function is returning a 500 Internal Error when called on Netlify.

## Most Likely Causes

### 1. Config File Not Found ⚠️
The bot needs `config/meanReversion.config.json` to run. Check if it's:
- ✅ Committed to git
- ✅ Accessible in Netlify build
- ✅ In the correct location

**Fix:**
```bash
# Verify file exists and is committed
git ls-files config/meanReversion.config.json

# If not committed, add it:
git add config/meanReversion.config.json
git commit -m "Add config file"
git push
```

### 2. Environment Variables Missing ⚠️
Required variables:
- `PRIVATE_KEY`
- `MAINNET_RPC`
- `NETLIFY_DATABASE_URL` or `DATABASE_URL`
- `DRY_RUN` (optional, but set to "true" for testing)

**Check:**
```bash
netlify env:list
```

**Set if missing:**
```bash
netlify env:set PRIVATE_KEY "your-key"
netlify env:set MAINNET_RPC "your-rpc-url"
netlify env:set DRY_RUN "true"
```

### 3. Database Connection Issue ⚠️
The bot needs to connect to Neon DB.

**Check:**
- Verify `NETLIFY_DATABASE_URL` is set correctly
- Check Neon dashboard for connection status
- Test connection via Neon MCP tools

### 4. Module Import Errors ⚠️
ES module imports might fail in Netlify environment.

**Check Netlify function logs:**
- Go to: https://app.netlify.com/projects/arbitly/functions
- Click on `bot-run`
- View logs tab for error details

## How to Debug

### Step 1: Check Function Logs
1. Open Netlify dashboard: https://app.netlify.com/projects/arbitly
2. Go to Functions → `bot-run`
3. Click "Logs" tab
4. Look for error stack traces

### Step 2: Verify Config File
```bash
# Check if file exists locally
ls -la config/meanReversion.config.json

# Check if committed
git ls-files config/meanReversion.config.json

# If missing, commit it
git add config/meanReversion.config.json
git commit -m "Add config file for Netlify"
git push
```

### Step 3: Test Locally with Netlify Environment
```bash
# Start Netlify dev (uses Netlify environment)
netlify dev

# In another terminal, trigger function
curl -X POST http://localhost:8888/.netlify/functions/bot-run
```

### Step 4: Check Environment Variables
```bash
# List all env vars
netlify env:list

# Get specific var
netlify env:get PRIVATE_KEY
netlify env:get MAINNET_RPC
netlify env:get NETLIFY_DATABASE_URL
```

## Quick Fixes

### If Config File Missing
```bash
cd /Users/misha/DEXTrader/solana-mean-reversion-bot
git add config/meanReversion.config.json
git commit -m "Add config file"
git push
# Then redeploy on Netlify
```

### If Environment Variables Missing
```bash
netlify env:set PRIVATE_KEY "your-private-key"
netlify env:set MAINNET_RPC "https://api.mainnet-beta.solana.com"
netlify env:set DRY_RUN "true"
```

### Redeploy After Fixes
After making changes:
1. Push to git
2. Netlify will auto-deploy
3. Or trigger manual deploy in Netlify dashboard

## Next Steps

1. **Check Netlify function logs** for actual error message
2. **Verify config file** is committed and accessible
3. **Check environment variables** are all set
4. **Test locally** with `netlify dev` to reproduce error
5. **Fix the issue** based on error logs
6. **Redeploy** and test again

## Expected Error Messages

### Config File Not Found
```
Configuration file not found at: /var/task/config/meanReversion.config.json
```

### Environment Variable Missing
```
Required environment variable PRIVATE_KEY is not set
```

### Database Connection Error
```
Failed to connect to database
```

Check the actual error in Netlify function logs to identify the exact issue.

