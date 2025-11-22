# Changelog - Mean Reversion Bot

## [Unreleased] - Mean Reversion Bot Implementation

### Added

#### Strategy Layer
- `src/strategy/types.ts` - Type definitions for holdings, actions, and configuration
- `src/strategy/meanReversion.ts` - Core mean-reversion decision logic
- `src/strategy/priceService.ts` - Jupiter quote fetching service

#### Execution Layer
- `src/execution/executeSwap.ts` - Single-leg swap executor

#### Tools & Utilities
- `src/tools/generateKeypair.ts` - Keypair generation helper
- `src/tools/printTokens.ts` - Token metadata printer
- `src/tools/printBtcPrices.ts` - Live price fetcher
- `src/tools/testMeanReversion.ts` - Decision logic test harness
- `src/tools/testSwapOnce.ts` - Single swap test script

#### Main Scripts
- `src/sanity.ts` - Environment sanity check
- `src/main-mean-reversion-sim.ts` - Paper trading simulation

#### Constants
- `src/constant/btcWrappers.ts` - BTC wrapper token definitions
- `.env.example` - Environment template

### Modified

#### `src/constant/address.ts`
- Added `TOKENS` object with structured token metadata (USDC, USDT, cbBTC, WBTC)
- Added `PublicKey` import
- Exported `TOKENS` alongside existing `STABLE_COIN`
- **Breaking**: None - original `STABLE_COIN` export preserved

#### `package.json`
- Added npm scripts:
  - `sanity` - Environment check
  - `sim` - Paper trading simulation
  - `generate-keypair` - Keypair generator
  - `print-tokens` - Token info printer
  - `print-btc-prices` - Live price fetcher
  - `test-mean-reversion` - Strategy tests
  - `test-swap-once` - Single swap test
- Added devDependencies:
  - `ts-node@^10.9.2`
  - `typescript@^5.9.3`
  - `@types/node@^24.10.1`

### Unchanged

**All original arbitrage bot functionality preserved:**
- `src/index.ts` - Original arbitrage bot unchanged
- `src/module/*` - All original modules unchanged
- `src/config/*` - Configuration files unchanged
- `src/fast-landing-api/*` - Transaction racing unchanged
- All original npm scripts (`dev`, `test`) unchanged

### Implementation Status

- ✅ Step 1: Boot and sanity-check
- ✅ Step 2: Add cbBTC & WBTC token metadata
- ✅ Step 3: Build reusable quote function
- ✅ Step 4: Implement mean-reversion decision logic
- ✅ Step 5: Wire prices + strategy into paper-trading loop
- ✅ Step 6: Build single-leg swap executor
- ⏳ Step 7: Bridge strategy + execution into live MVP runner
- ⏳ Step 8: Configuration + safety polish

### Notes

- Mean-reversion bot is **completely separate** from original arbitrage bot
- Both bots can coexist without conflicts
- Original bot functionality remains fully intact
- All new code follows existing codebase patterns

