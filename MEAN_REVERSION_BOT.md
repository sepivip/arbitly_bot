# Mean Reversion Bot Documentation

## Overview

This is a **mean-reversion trading bot** built on top of the existing `jupiter-arbitrage-bot` codebase. It watches prices of wrapped BTC tokens (cbBTC and WBTC) and automatically swaps between them when price spreads exceed configured thresholds, slowly growing your BTC stack.

**Key Features:**
- Watches cbBTC ↔ WBTC price ratios via Jupiter Aggregator
- Automatically swaps when spreads exceed thresholds
- Pure strategy logic (fully testable)
- Paper-trading simulation mode
- Dry-run mode for live testing
- Uses Jupiter's optimal routing (direct or multi-hop)

## Architecture

### File Structure

```
src/
├── strategy/              # NEW - Strategy logic
│   ├── types.ts          # Type definitions (Holding, Action, Config)
│   ├── meanReversion.ts  # Core decision logic
│   └── priceService.ts   # Jupiter quote fetching
├── execution/            # NEW - Swap execution
│   └── executeSwap.ts    # Single-leg swap executor
├── tools/                # NEW - Utility scripts
│   ├── generateKeypair.ts
│   ├── printTokens.ts
│   ├── printBtcPrices.ts
│   ├── testMeanReversion.ts
│   └── testSwapOnce.ts
├── constant/
│   ├── address.ts        # MODIFIED - Added TOKENS object
│   └── btcWrappers.ts    # NEW - BTC wrapper constants
├── sanity.ts             # NEW - Environment sanity check
└── main-mean-reversion-sim.ts  # NEW - Paper trading simulation
```

### Modified Files

**`src/constant/address.ts`**
- Added `TOKENS` object with metadata for USDC, USDT, cbBTC, WBTC
- Original `STABLE_COIN` object unchanged
- Exports both `STABLE_COIN` and `TOKENS`

**`package.json`**
- Added npm scripts for mean-reversion bot
- Added devDependencies: `ts-node`, `typescript`, `@types/node`
- Original scripts unchanged

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
PRIVATE_KEY=your_base58_private_key_here
MAINNET_RPC=https://mainnet.helius-rpc.com/?api-key=your-key
UPPER_AMOUNT_WITH_DECIMAL=0
```

**Generate a keypair:**
```bash
npm run generate-keypair
```

Copy the private key to your `.env` file.

### 3. Verify Setup

Run sanity check:
```bash
npm run sanity
```

Expected output:
```
✅ Sanity check passed!
📡 Current slot: [slot number]
🔑 Wallet public key: [your pubkey]
🌐 RPC endpoint: [your RPC]
```

## Usage

### Testing Components

**1. Print Token Metadata**
```bash
npm run print-tokens
```

**2. Fetch Live Prices**
```bash
npm run print-btc-prices
```

**3. Test Decision Logic**
```bash
npm run test-mean-reversion
```

**4. Paper Trading Simulation**
```bash
npm run sim
```
Runs a simulation with virtual portfolio (no real swaps).

**5. Test Single Swap** ⚠️ **REAL SWAP**
```bash
npm run test-swap-once
```
Executes a real swap on mainnet (0.0001 BTC). Use with caution!

### Strategy Logic

The bot uses a mean-reversion strategy:

1. **Fetches quote**: Gets direct quote cbBTC → WBTC from Jupiter
2. **Calculates ratio**: `ratio = outAmount / inAmount`
3. **Decides action**:
   - If `ratio > 1.003` and holding cbBTC → Swap to WBTC (cbBTC is cheaper)
   - If `ratio < 0.997` and holding WBTC → Swap to cbBTC (cbBTC is expensive)
   - Otherwise → Hold

**Default Configuration:**
- `upperThreshold`: 0.003 (0.3%)
- `lowerThreshold`: 0.003 (0.3%)
- `neutralBand`: 0.001 (0.1%)

### How It Works

1. **Price Fetching**: Uses Jupiter's quote API which automatically finds the best route (direct or multi-hop through multiple DEXs)

2. **Decision Making**: Pure function `decideAction(ratio, holding, config)` - fully testable, no side effects

3. **Execution**: Uses Jupiter's `swap-instructions` API to get pre-built transactions, signs and sends them

## Code Changes Summary

### New Files Created

| File | Purpose |
|------|---------|
| `src/strategy/types.ts` | Type definitions |
| `src/strategy/meanReversion.ts` | Core decision logic |
| `src/strategy/priceService.ts` | Jupiter quote fetching |
| `src/execution/executeSwap.ts` | Swap execution |
| `src/constant/btcWrappers.ts` | BTC wrapper constants |
| `src/sanity.ts` | Environment check |
| `src/main-mean-reversion-sim.ts` | Paper trading simulation |
| `src/tools/*.ts` | Utility scripts |

### Modified Files

| File | Changes |
|------|---------|
| `src/constant/address.ts` | Added `TOKENS` object, kept `STABLE_COIN` |
| `package.json` | Added scripts and devDependencies |

### Unchanged Files

**All original arbitrage bot code remains untouched:**
- `src/index.ts` - Original arbitrage bot still works
- `src/module/*` - All original modules unchanged
- `src/config/*` - Config files unchanged

The mean-reversion bot is **completely separate** and doesn't interfere with the original bot.

## API Reference

### `getDirectQuote(inputMint, outputMint, amountRaw)`

Fetches the best quote from Jupiter (may use multi-hop routing).

```typescript
import { getDirectQuote } from "./strategy/priceService";
import { TOKENS } from "./constant/address";

const quote = await getDirectQuote(
  TOKENS.CBBTC.mint,
  TOKENS.WBTC.mint,
  BigInt(1 * 10 ** 8) // 1 BTC
);

const ratio = Number(quote.outAmount) / Number(quote.inAmount);
```

### `decideAction(ratio, holding, config)`

Pure function that decides what action to take.

```typescript
import { decideAction, defaultConfig } from "./strategy/meanReversion";

const action = decideAction(1.004, "CBBTC", defaultConfig);
// Returns: { type: "SWAP_TO_WBTC" } | { type: "SWAP_TO_CBBTC" } | { type: "HOLD" }
```

### `executeSwap({ inputMint, outputMint, amountIn, slippageBps })`

Executes a real swap on-chain.

```typescript
import { executeSwap } from "./execution/executeSwap";

const signature = await executeSwap({
  inputMint: TOKENS.CBBTC.mint,
  outputMint: TOKENS.WBTC.mint,
  amountIn: BigInt(10000000), // 0.1 BTC (8 decimals)
  slippageBps: 50, // 0.5%
});
```

## Configuration

### Mean Reversion Config

Default thresholds can be adjusted in `src/strategy/meanReversion.ts`:

```typescript
export const defaultConfig: MeanReversionConfig = {
  upperThreshold: 0.003,  // 0.3% - swap when cbBTC is cheaper
  lowerThreshold: 0.003,  // 0.3% - swap when cbBTC is expensive
  neutralBand: 0.001,      // 0.1% - hold when within this band
};
```

### Environment Variables

| Variable | Description | Default | Example |
|----------|-------------|---------|---------|
| `PRIVATE_KEY` | Base58 encoded wallet private key | Required | `3FwFF2bHP...` |
| `MAINNET_RPC` | Solana RPC endpoint | Required | `https://mainnet.helius-rpc.com/...` |
| `DRY_RUN` | Enable dry-run mode (no real swaps) | `false` | `true` |
| `POLL_INTERVAL_MS` | Poll interval in milliseconds | `5000` | `5000` |
| `TRADE_FRACTION` | Fraction of holding to trade | `0.5` | `0.5` (50%) |
| `MIN_TRADE_BTC` | Minimum trade size in BTC | `0.001` | `0.001` |
| `SLIPPAGE_BPS` | Slippage in basis points | `1` | `1` (0.01%) |
| `UPPER_AMOUNT_WITH_DECIMAL` | Not used by mean-reversion bot | `0` | `0` |

## Testing

### Unit Tests

Test the decision logic:
```bash
npm run test-mean-reversion
```

### Integration Tests

1. **Paper Trading**: `npm run sim` - No real swaps
2. **Live Prices**: `npm run print-btc-prices` - Real quotes
3. **Single Swap**: `npm run test-swap-once` - ⚠️ Real swap

## Transaction Cost Optimization

The bot is optimized to minimize transaction costs:

1. **Low Slippage**: 1 BPS (0.01%) - minimizes price impact
2. **Shared Accounts**: Reduces transaction size = lower base fees
3. **Dynamic Compute Units**: Only pay for compute actually used
4. **Auto Priority Fees**: Jupiter calculates optimal fee (not excessive)
5. **Versioned Transactions (v0)**: More efficient than legacy transactions

**Estimated cost per swap**: ~0.00002-0.0001 SOL (~$0.003-0.015 at $150/SOL)

See [TRANSACTION_OPTIMIZATION.md](./TRANSACTION_OPTIMIZATION.md) for details.

## Safety

- **Dry-run mode**: Enabled with `DRY_RUN=true`
- **Small test amounts**: Use 0.0001 BTC or less for testing
- **Monitor**: Watch Solscan for transaction confirmations
- **Extreme spread detection**: Skips trades if spread >1% (possible depeg)
- **Minimum trade size**: Only trades when size justifies fees

## Next Steps

- **Step 7**: Build live MVP runner with dry-run mode
- **Step 8**: Add configuration file and safety polish

## Troubleshooting

**"PRIVATE_KEY not found"**
- Make sure `.env` file exists and contains `PRIVATE_KEY`

**"Quote fetch failed"**
- Check RPC endpoint is working: `npm run sanity`
- Verify token addresses are correct: `npm run print-tokens`

**"Transaction failed"**
- Ensure wallet has SOL for fees
- Check token balances
- Verify slippage tolerance is reasonable

## License

Same as original repository.

## Credits

Built on top of `vvizardev/jupiter-arbitrage-bot` - original arbitrage bot code remains unchanged.

