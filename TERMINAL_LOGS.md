# Viewing Bot Logs in Terminal

## 🖥️ Real-Time Logs (Live Streaming)

### Bot Execution Logs
```bash
# Stream live logs from bot-run function
netlify logs:function bot-run
```

This will show:
- ✅ Bot iteration start times
- ✅ Execution duration
- ✅ Memory usage
- ✅ Success/error messages
- ✅ Database operation results

### API State Logs
```bash
# Stream live logs from api-state function
netlify logs:function api-state
```

### All Site Logs
```bash
# Stream all logs from the site
netlify logs
```

## 📋 Recent Logs (Non-Streaming)

### View Recent Logs
```bash
# Get recent logs for a function
netlify logs:function bot-run
```

### View All Site Logs
```bash
# Get all site logs
netlify logs
```

## 🔍 Alternative: Netlify Dashboard

The easiest way to view logs is through the Netlify Dashboard:
1. Go to: https://app.netlify.com/projects/arbitly
2. Click **"Functions"** tab
3. Click on **"bot-run"**
4. Click **"Logs"** tab

## 📊 What You'll See

### Successful Execution
```
Dec 4, 08:04:14 AM: 880e2cd7 INFO   Bot iteration started at: 2025-12-04T16:04:14.628Z
Dec 4, 08:04:14 AM: 880e2cd7 INFO   Bot iteration completed successfully in 252ms
Dec 4, 08:04:14 AM: 880e2cd7 Duration: 291.71 ms	Memory Usage: 215 MB
```

### Errors
```
Dec 4, 08:04:14 AM: 880e2cd7 ERROR  Bot iteration failed: Error message here
Dec 4, 08:04:14 AM: 880e2cd7 ERROR  Error stack: [stack trace]
Dec 4, 08:04:14 AM: 880e2cd7 Duration: 62.69 ms	Memory Usage: 219 MB
```

## 🚀 Quick Start

1. **Open terminal** in the project directory
2. **Run live logs:**
   ```bash
   cd /Users/misha/DEXTrader/solana-mean-reversion-bot
   netlify functions:log bot-run --live
   ```
3. **Watch real-time execution** as the bot runs every minute

## 💡 Tips

- **Press Ctrl+C** to stop streaming
- **Use `--live` flag** for real-time updates
- **Without `--live`** you get a snapshot of recent logs
- **Logs are color-coded** (INFO in green, ERROR in red)

## 🔗 Alternative: Netlify Dashboard

If you prefer a web interface:
1. Go to: https://app.netlify.com/projects/arbitly
2. Click **"Functions"** tab
3. Click on **"bot-run"**
4. Click **"Logs"** tab

## 📝 Example Output

```bash
$ netlify functions:log bot-run --live

Dec 4, 08:04:14 AM: 880e2cd7 INFO   Bot iteration started at: 2025-12-04T16:04:14.628Z
Dec 4, 08:04:14 AM: 880e2cd7 INFO   Bot iteration completed successfully in 252ms
Dec 4, 08:04:14 AM: 880e2cd7 Duration: 291.71 ms	Memory Usage: 215 MB

Dec 4, 08:05:14 AM: a1b2c3d4 INFO   Bot iteration started at: 2025-12-04T16:05:14.123Z
Dec 4, 08:05:14 AM: a1b2c3d4 INFO   Bot iteration completed successfully in 198ms
Dec 4, 08:05:14 AM: a1b2c3d4 Duration: 237.45 ms	Memory Usage: 214 MB
```

## 🛠️ Troubleshooting

**No logs showing?**
- Make sure you're authenticated: `netlify login`
- Check function name is correct: `netlify functions:list`
- Verify function is deployed: `netlify status`

**Logs not updating?**
- Bot runs every minute (scheduled)
- Trigger manually: `curl -X POST https://arbitly.netlify.app/.netlify/functions/bot-run`
- Then check logs again

