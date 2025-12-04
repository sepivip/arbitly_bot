# How to View Bot Results & Logs

## 🎯 Quick Access Methods

### 1. **Dashboard UI** (Easiest)
Visit: **https://arbitly.netlify.app**
- Updates every 2 seconds automatically
- Shows real-time bot state, trades, and activities
- Visual cards with all metrics

### 2. **API Endpoint** (Programmatic)
```bash
# Get current bot state, trades, and activities
curl https://arbitly.netlify.app/.netlify/functions/api-state
```

**Response includes:**
- Bot state (status, balances, ratio, spread, action)
- Recent trades (last 50)
- Recent activities (last 100)

### 3. **Netlify Function Logs** (Real-time execution logs)

**Via CLI:**
```bash
# Live logs (streaming)
netlify functions:log bot-run --live

# Recent logs (last 100 lines)
netlify functions:log bot-run

# Specific function
netlify functions:log api-state
```

**Via Netlify Dashboard:**
1. Go to: https://app.netlify.com/projects/arbitly
2. Click **"Functions"** tab
3. Click on **"bot-run"** function
4. Click **"Logs"** tab
5. View real-time execution logs

### 4. **Database Queries** (Direct database access)

**Via Neon MCP (if available):**
```sql
-- Get recent activities
SELECT * FROM activities ORDER BY timestamp DESC LIMIT 20;

-- Get recent trades
SELECT * FROM trades ORDER BY timestamp DESC LIMIT 20;

-- Get current bot state
SELECT * FROM bot_state LIMIT 1;
```

**Via API (indirect):**
The `/api/state` endpoint queries the database and returns formatted results.

## 📊 What Each Method Shows

### Dashboard UI
- ✅ Visual cards with metrics
- ✅ Color-coded status indicators
- ✅ Trade history table
- ✅ Activity log with timestamps
- ✅ Auto-refreshes every 2 seconds

### API Endpoint (`/api/state`)
- ✅ JSON format (easy to parse)
- ✅ Bot state object
- ✅ Array of recent trades
- ✅ Array of recent activities
- ✅ Timestamps in ISO format

### Function Logs
- ✅ Execution start/end times
- ✅ Execution duration
- ✅ Memory usage
- ✅ Error messages (if any)
- ✅ Console.log outputs

### Database
- ✅ Raw data (all fields)
- ✅ Historical data (not limited to recent)
- ✅ Can query specific time ranges
- ✅ Can aggregate statistics

## 🔍 Example API Response

```json
{
  "status": "running",
  "iteration": 42,
  "holding": "CBBTC",
  "cbBalance": 0.5,
  "wbBalance": 0.3,
  "totalBtc": 0.8,
  "initialBtc": 0.75,
  "ratio": 1.05,
  "spread": 0.05,
  "action": "HOLD",
  "consecutiveErrors": 0,
  "startTime": "2025-12-04T15:00:00.000Z",
  "lastUpdate": "2025-12-04T16:04:14.628Z",
  "recentTrades": [
    {
      "timestamp": "2025-12-04T16:04:14.000Z",
      "type": "DRY_RUN_SWAP",
      "from": "CBBTC",
      "to": "WBTC",
      "amount": 0.5,
      "gain": 0.01,
      "signature": null
    }
  ],
  "recentActivity": [
    {
      "timestamp": "2025-12-04T16:04:14.000Z",
      "message": "Bot started",
      "type": "info"
    }
  ]
}
```

## 🚀 Quick Commands

```bash
# View dashboard
open https://arbitly.netlify.app

# Get current state (formatted)
curl -s https://arbitly.netlify.app/.netlify/functions/api-state | jq '.'

# Watch live logs
netlify functions:log bot-run --live

# Trigger bot manually
curl -X POST https://arbitly.netlify.app/.netlify/functions/bot-run

# Check function status
netlify functions:list
```

## 📝 Monitoring Tips

1. **For real-time monitoring**: Use the Dashboard UI
2. **For debugging**: Use Netlify function logs
3. **For automation**: Use the API endpoint
4. **For historical analysis**: Query the database directly

## 🐛 Troubleshooting

**No data showing?**
- Check if bot is running: `curl https://arbitly.netlify.app/.netlify/functions/bot-run`
- Check function logs for errors
- Verify database connection in Netlify environment variables

**Dashboard not updating?**
- Check browser console for errors
- Verify API endpoint is accessible
- Check network tab for failed requests

