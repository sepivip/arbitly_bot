# How to Restore This Checkpoint

## Quick Restore

```bash
cd /Users/misha/DEXTrader/jupiter-arbitrage-bot

# Check current git status
git status

# If you need to restore to this checkpoint:
git log --oneline | grep "Checkpoint: Mean Reversion Bot MVP"
git checkout <commit-hash>

# Or if you're on a different branch:
git checkout master
git pull origin master
```

## Full Restore Steps

### 1. Verify Repository State
```bash
cd /Users/misha/DEXTrader/jupiter-arbitrage-bot
git status
git log --oneline -5
```

### 2. Restore to Checkpoint
```bash
# Find the checkpoint commit
git log --oneline | grep "Checkpoint: Mean Reversion Bot MVP"

# Checkout that commit (replace <hash> with actual commit hash)
git checkout <commit-hash>

# Or create a branch from checkpoint
git checkout -b restore-checkpoint <commit-hash>
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Setup Environment
```bash
# Copy example env file
cp .env.example .env

# Edit .env and add:
# PRIVATE_KEY=your_base58_private_key
# MAINNET_RPC=your_rpc_url
```

### 5. Verify Configuration
```bash
npm run validate-config
npm run check-balance
```

### 6. Test Bot
```bash
# Dry-run first
npm run bot:dry-run

# Then live mode
npm run bot
```

## Files Included in Checkpoint

### Core Bot Files
- `src/main-mean-reversion.ts` - Live bot
- `src/main-mean-reversion-sim.ts` - Simulation
- `src/execution/executeSwap.ts` - Swap executor
- `src/strategy/meanReversion.ts` - Decision logic
- `src/strategy/priceService.ts` - Quote fetcher
- `src/config/meanReversion.ts` - Config loader

### Configuration
- `config/meanReversion.config.json` - Bot settings
- `.env.example` - Environment template
- `ecosystem.config.js` - PM2 config

### Documentation
- `CHECKPOINT.md` - This checkpoint details
- `DEPLOYMENT.md` - Deployment guide
- `MEAN_REVERSION_BOT.md` - Full documentation
- `RESTORE_CHECKPOINT.md` - This file

### Tools
- `src/tools/checkBalance.ts`
- `src/tools/validateConfig.ts`
- `src/tools/testMeanReversion.ts`
- And more...

## Verification Checklist

After restoring, verify:

- [ ] `npm install` completes without errors
- [ ] `.env` file exists with `PRIVATE_KEY` and `MAINNET_RPC`
- [ ] `npm run validate-config` passes
- [ ] `npm run check-balance` shows wallet balance
- [ ] `npm run bot:dry-run` runs without errors
- [ ] Configuration file exists: `config/meanReversion.config.json`
- [ ] All source files are present in `src/`

## Current Configuration Values

- **Threshold:** 0.15%
- **Poll interval:** 5 seconds
- **Trade amount:** 100% of balance
- **Min trade:** 0.001 BTC
- **Slippage:** 0.01%

## API Endpoints

- **Quotes:** `https://lite-api.jup.ag/swap/v1/quote`
- **Swaps:** `https://lite-api.jup.ag/swap/v1/swap`

## Troubleshooting

### If restore fails:
```bash
# Reset to checkpoint
git reset --hard <commit-hash>

# Or restore specific files
git checkout <commit-hash> -- <file-path>
```

### If dependencies are missing:
```bash
rm -rf node_modules package-lock.json
npm install
```

### If config is missing:
```bash
# Check if config file exists
ls config/meanReversion.config.json

# If not, create it from CHECKPOINT.md values
```

## Notes

- This checkpoint represents a **fully functional MVP**
- All core features are working
- Bot is ready for live trading
- See `CHECKPOINT.md` for complete details

