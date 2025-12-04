# Running Bot on Netlify Server

## ✅ DRY_RUN Mode Enabled

DRY_RUN has been set to `true` on Netlify. The bot will:
- ✅ Execute all logic
- ✅ Check balances
- ✅ Calculate trades
- ✅ Store data in database
- ❌ **NOT execute real trades** (safe for testing)

## How to Run Bot on Server

### Option 1: Wait for Scheduled Execution (Automatic)
The bot runs automatically every minute via the scheduled function.

**Check logs:**
```bash
netlify functions:log bot-run
```

**Or view in dashboard:**
- Go to: https://app.netlify.com/projects/arbitly/functions
- Click on `bot-run` function
- View logs tab

### Option 2: Trigger Manually via API

**From terminal:**
```bash
curl -X POST https://arbitly.netlify.app/.netlify/functions/bot-run
```

**Expected response:**
```json
{
  "success": true,
  "executionTime": 1234,
  "timestamp": "2025-12-04T15:30:00.000Z"
}
```

### Option 3: Use Netlify CLI to Invoke

```bash
# Make sure netlify dev is running first
netlify dev

# In another terminal, invoke the function
netlify functions:invoke bot-run
```

## Monitor Execution

### 1. Check Function Logs
```bash
# Live logs
netlify functions:log bot-run --live

# Recent logs
netlify functions:log bot-run
```

### 2. Check Database
```bash
# Via API
curl https://arbitly.netlify.app/api/state

# Should show:
# - Bot state updates
# - Activities logged
# - Trades (marked as DRY_RUN_SWAP if executed)
```

### 3. Check Dashboard
Visit: https://arbitly.netlify.app
- Updates every 2 seconds
- Shows bot state, trades, activities

## What to Look For

### ✅ Success Indicators
- Function executes without errors
- Bot state appears in database
- Activities logged
- API returns updated state
- Dashboard shows data

### ❌ Error Indicators
- Function returns 500 error
- No data in database
- API returns error message
- Logs show exceptions

## Troubleshooting

### Function Not Running
1. Check environment variables are set:
   ```bash
   netlify env:list
   ```
2. Verify DRY_RUN is set:
   ```bash
   netlify env:get DRY_RUN
   ```
3. Check function logs for errors

### Database Connection Issues
1. Verify `NETLIFY_DATABASE_URL` is set
2. Check Neon dashboard for connection status
3. Test connection via Neon MCP tools

### Bot Logic Errors
1. Check function logs for stack traces
2. Verify `PRIVATE_KEY` and `MAINNET_RPC` are correct
3. Ensure `config/meanReversion.config.json` is accessible

## Next Steps

1. **Trigger the function** (use Option 2 above)
2. **Check logs** for execution status
3. **Monitor database** for data updates
4. **Review dashboard** for real-time updates
5. **When ready**, disable DRY_RUN:
   ```bash
   netlify env:set DRY_RUN "false"
   ```

