# Bot Execution Clarification

## ✅ **CORRECTED UNDERSTANDING**

### Bot Execution Model
- **Bot runs from terminal** - Only admins can launch it
- **Runs continuously** - Executes in a loop until stopped (Ctrl+C)
- **Dashboard is read-only** - Only displays data, does NOT execute bot

### What Updates Every 5 Seconds?

**The price checking/quote fetching from Jupiter API** - NOT the bot execution itself.

When the bot is running:
1. Bot runs in a continuous loop
2. Each iteration:
   - Checks balances
   - **Calls Jupiter API** to get price quote (`getDirectQuote()`)
   - Calculates ratio and spread
   - Decides action (SWAP/HOLD)
   - Executes swap if needed
3. **Waits `pollIntervalMs`** (now 5 seconds = 5000ms) before next iteration
4. Repeats

So **every 5 seconds**, the bot:
- ✅ Calls Jupiter API to get fresh price quotes
- ✅ Updates state in database
- ✅ Makes trading decisions

## Configuration Updated

**File**: `config/meanReversion.config.json`
- Changed `pollIntervalMs` from `10000` (10 seconds) to `5000` (5 seconds)

This means when the bot runs, it will:
- Check Jupiter prices every 5 seconds
- Update database every 5 seconds
- Make trading decisions every 5 seconds

## Dashboard Behavior

**Dashboard (`public/index.html`)**:
- ✅ **ONLY** polls `/api/state` every 2 seconds to display data
- ❌ **DOES NOT** execute the bot
- ❌ **DOES NOT** trigger any bot logic

## How to Run the Bot

### From Terminal (Admin Only)
```bash
# Run bot locally
npm run bot

# Or with dry-run
npm run bot:dry-run
```

### Netlify Function (Optional)
The `bot-run.mts` function can be called manually via API:
```bash
curl -X POST https://arbitly.netlify.app/.netlify/functions/bot-run
```

But the **primary way** is running from terminal.

## Summary

| Component | What It Does | Frequency |
|-----------|--------------|-----------|
| **Bot (terminal)** | Runs continuously, checks prices, executes trades | Every 5 seconds (pollIntervalMs) |
| **Jupiter API calls** | Get price quotes for cbBTC ↔ WBTC | Every 5 seconds (when bot is running) |
| **Dashboard** | Displays bot state, trades, activities | Updates UI every 2 seconds (read-only) |
| **Database** | Stores bot state, trades, activities | Updated every 5 seconds (when bot runs) |

## Key Points

1. ✅ **Bot runs from terminal** - Admin launches it
2. ✅ **Price checking every 5 seconds** - Jupiter API calls
3. ✅ **Dashboard is read-only** - Just displays data
4. ✅ **Config updated** - `pollIntervalMs: 5000` (5 seconds)

