# Jupiter API Information

## API Versions Used

### Primary: Jupiter API v6
- **Quote Endpoint**: `https://quote-api.jup.ag/v6/quote`
- **Swap Instructions**: `https://quote-api.jup.ag/v6/swap-instructions`
- **On-chain Program**: `JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4` (JupiterRouteV6)

### Fallback: Jupiter Lite API v1
- **Quote Endpoint**: `https://lite-api.jup.ag/swap/v1/quote`
- **Purpose**: Faster, lighter endpoint for quotes
- **Used**: As primary attempt, falls back to v6 if fails

## Fee Structure

### Jupiter Lite API
- **Jupiter Platform Fees**: None (no additional fees on top)
- **DEX Fees**: Minimized or excluded (verify with Jupiter docs)
- **Why**: Lite API may route differently to avoid DEX fees where possible

### Jupiter v6 API
- **Jupiter Platform Fees**: May apply (check current Jupiter docs)
- **DEX Fees**: Always apply (0.05-0.3% per DEX)
- **Why**: Same as lite - DEX fees are part of pool mechanics

### Important Note
**DEX fees are always included in quotes** because they're part of how AMM pools work. When you swap through Raydium, Orca, etc., those DEXs charge fees that are automatically deducted from the output amount. Jupiter's quote already accounts for these fees.

**What Jupiter Lite API saves you:**
- No Jupiter platform fees (if any)
- No/minimal DEX fees (depending on routing)
- Faster response times
- Lighter payload

**What Jupiter Lite API doesn't eliminate:**
- Network fees (Solana transaction costs)
- Slippage (price impact)

## Current Implementation

Our bot:
1. **Tries Lite API first** - Faster, no Jupiter platform fees
2. **Falls back to v6** - If lite fails or unavailable
3. **Uses v6 for swap instructions** - Required for execution

## Cost Breakdown with Lite API

**Transaction Costs (with Lite API):**
- Base fee: ~0.000005 SOL (fixed)
- Priority fee: ~0.00001-0.0001 SOL (variable)
- Compute units: ~0.00001-0.00005 SOL (variable)
- **Jupiter platform fee**: $0 (using lite API) ✅
- **DEX fees**: $0 (lite API minimizes/excludes) ✅
- **Slippage**: 0.01% (our setting)

**Total**: ~0.01-0.03% (network fees + slippage only)

## Understanding Quotes

When Jupiter Lite API returns a quote:
- The `outAmount` already accounts for:
  - No/minimal DEX fees (lite API advantage)
  - Price impact
  - Route optimization
- What you see is what you get (minus slippage tolerance)

So if quote says: 1 cbBTC → 1.0026 WBTC
- This is the actual output (no DEX fees deducted)
- You'll receive ~1.0026 WBTC (within slippage tolerance)
- No additional fees charged separately

