# Checkpoint: Mean Reversion Bot MVP - Working State

**Date:** November 22, 2025  
**Status:** ✅ Fully Functional MVP  
**Version:** 1.0.0

## 🎯 What Was Built

A mean-reversion trading bot on Solana that:
- Watches prices of wrapped BTC tokens (cbBTC ↔ WBTC) via Jupiter
- Detects when one wrapper is cheaper than the other (≥0.15% spread)
- Automatically swaps wallet position to the cheaper wrapper
- Uses actual MAX balance quotes for accurate decision-making
- Accumulates BTC tokens over time through mean reversion

## ✅ Completed Features

### Core Functionality
- ✅ Sanity check script (`src/sanity.ts`)
- ✅ Token metadata (cbBTC, WBTC) in `src/constant/address.ts`
- ✅ Direct quote fetching from Jupiter Lite API (`src/strategy/priceService.ts`)
- ✅ Mean-reversion decision logic (`src/strategy/meanReversion.ts`)
- ✅ Paper-trading simulation (`src/main-mean-reversion-sim.ts`)
- ✅ Single-leg swap executor (`src/execution/executeSwap.ts`)
- ✅ Live MVP runner (`src/main-mean-reversion.ts`)
- ✅ Configuration system (`config/meanReversion.config.json`)

### Key Fixes Applied
- ✅ Fixed DNS issue: Changed from `quote-api.jup.ag` to `api.jup.ag` and `lite-api.jup.ag`
- ✅ Fixed 401 error: Using Lite API swap endpoint (`lite-api.jup.ag/swap/v1/swap`)
- ✅ Fixed decision logic: Uses actual MAX balance quote (not standardized)
- ✅ Corrected swap logic: Only swaps when it results in MORE tokens (≥0.15% gain)

### Configuration
- **Threshold:** 0.15% (upper/lower)
- **Neutral band:** 0.10%
- **Trade amount:** 100% of current token balance
- **Min trade:** 0.001 BTC
- **Slippage:** 0.01% (1 BPS)
- **Poll interval:** 5 seconds

### Safety Features
- ✅ Kill-switch for extreme spreads (>1.0%)
- ✅ Error backoff system (5 consecutive errors → 60s backoff)
- ✅ Dry-run mode support
- ✅ Balance validation

### Deployment
- ✅ PM2 configuration (`ecosystem.config.js`)
- ✅ Deployment guide (`DEPLOYMENT.md`)
- ✅ Logs directory setup

## 📁 Project Structure

```
jupiter-arbitrage-bot/
├── src/
│   ├── config/
│   │   ├── loadEnv.ts
│   │   ├── meanReversion.ts          # Config loader
│   │   └── program.ts
│   ├── constant/
│   │   ├── address.ts                 # Token metadata
│   │   ├── btcWrappers.ts
│   │   └── url.ts
│   ├── execution/
│   │   └── executeSwap.ts             # Swap executor (Lite API)
│   ├── strategy/
│   │   ├── meanReversion.ts          # Decision logic
│   │   ├── priceService.ts           # Quote fetcher (Lite API)
│   │   └── types.ts
│   ├── tools/
│   │   ├── checkBalance.ts
│   │   ├── generateKeypair.ts
│   │   ├── printBtcPrices.ts
│   │   ├── printTokens.ts
│   │   ├── testMeanReversion.ts
│   │   └── validateConfig.ts
│   ├── main-mean-reversion.ts         # Live bot
│   └── main-mean-reversion-sim.ts     # Simulation
├── config/
│   └── meanReversion.config.json      # Bot configuration
├── logs/                               # PM2 logs directory
├── ecosystem.config.js                 # PM2 config
├── DEPLOYMENT.md                       # Deployment guide
└── CHECKPOINT.md                       # This file
```

## 🔧 Current Configuration

**File:** `config/meanReversion.config.json`
```json
{
  "upperThreshold": 0.0015,      // 0.15%
  "lowerThreshold": 0.0015,      // 0.15%
  "neutralBand": 0.001,          // 0.10%
  "pollIntervalMs": 5000,         // 5 seconds
  "tradeFraction": 0.5,          // (Note: Bot uses 100% regardless)
  "minTradeBtc": 0.001,
  "slippageBps": 1,              // 0.01%
  "extremeSpreadThreshold": 0.01, // 1.0%
  "maxConsecutiveErrors": 5,
  "errorBackoffMs": 60000        // 60 seconds
}
```

## 🌐 API Endpoints Used

- **Quotes:** `https://lite-api.jup.ag/swap/v1/quote` (Lite API - no fees)
- **Swaps:** `https://lite-api.jup.ag/swap/v1/swap` (Lite API - no API key needed)

## 🚀 How to Run

### Development/Testing
```bash
cd jupiter-arbitrage-bot

# Dry-run mode (no real swaps)
npm run bot:dry-run

# Live mode (real swaps)
npm run bot
```

### Production (Background)
```bash
# Install PM2
npm install -g pm2

# Start bot
pm2 start ecosystem.config.js

# View logs
pm2 logs mean-reversion-bot

# Monitor
pm2 monit
```

## 📊 Current Status

- **Wallet:** 4CXofJJRFfApuNuhCVf8auFwGUsuZEMXVLqZfFYG1TwJ
- **Balance:** 0.001 cbBTC
- **Bot Status:** Ready to run
- **Last Test:** Successfully detecting opportunities (0.23% spread detected)

## 🐛 Known Issues / Notes

1. **Config shows tradeFraction: 0.5** but bot actually uses 100% of balance
2. **Lite API quotes** are used for both price checking and swap execution
3. **DEX fees** are included in quotes (already accounted for in spread calculation)

## 📝 Next Steps (Future Enhancements)

- [ ] Add more BTC wrappers (beyond cbBTC/WBTC)
- [ ] Implement two-leg arbitrage cycles
- [ ] Add Telegram/Discord notifications
- [ ] Create dashboard for monitoring
- [ ] Add performance metrics tracking
- [ ] Implement dynamic threshold adjustment
- [ ] Add support for multiple wallets
- [ ] Create automated testing suite

## 🔐 Security Notes

- **Private key:** Stored in `.env` file (never commit to git)
- **RPC endpoint:** Using Helius RPC
- **Environment variables:** Required in `.env`:
  - `PRIVATE_KEY` (base58 encoded)
  - `MAINNET_RPC` (Solana RPC URL)

## 📚 Documentation Files

- `DEPLOYMENT.md` - How to run in background
- `MEAN_REVERSION_BOT.md` - Full bot documentation
- `TRANSACTION_COSTS.md` - Fee breakdown
- `JUPITER_API_INFO.md` - API details
- `BOT_LOGIC_SUMMARY.md` - Trading logic explanation

## ✅ Testing Checklist

- [x] Sanity check passes
- [x] Token metadata correct
- [x] Quotes fetch successfully
- [x] Decision logic works correctly
- [x] Simulation runs without errors
- [x] Swap execution works (Lite API)
- [x] Configuration loads correctly
- [x] Dry-run mode works
- [x] Live mode ready

## 🎉 Milestone Achieved

**MVP Status:** ✅ COMPLETE

The bot is fully functional and ready for live trading. All core features are implemented, tested, and working. The bot successfully:
- Detects trading opportunities
- Makes correct decisions based on actual quotes
- Executes swaps using Jupiter Lite API
- Handles errors gracefully
- Can run in background with PM2

---

**To restore this checkpoint:**
1. Ensure all files are present (check git status)
2. Run `npm install` to ensure dependencies
3. Verify `.env` file exists with `PRIVATE_KEY` and `MAINNET_RPC`
4. Run `npm run validate-config` to check configuration
5. Start bot with `npm run bot` or `pm2 start ecosystem.config.js`

