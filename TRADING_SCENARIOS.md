# Trading Scenarios Breakdown

This document explains when the bot will swap and when it will hold at different price points.

## Configuration

- **Upper Threshold**: 0.25% (0.0025)
- **Lower Threshold**: 0.25% (0.0025)
- **Neutral Band**: ±0.10% (0.001)

## Understanding the Ratio

The ratio is calculated as: `WBTC / cbBTC` from a direct quote.

- **Ratio > 1.0**: cbBTC is **cheaper** (you get more WBTC per cbBTC)
- **Ratio < 1.0**: cbBTC is **more expensive** (you get less WBTC per cbBTC)
- **Ratio = 1.0**: Perfect parity

## Decision Logic

### 1. Neutral Band (HOLD)
If the spread is within ±0.10% of parity:
- **Action**: HOLD
- **Reason**: Spread too small, transaction costs would eat profits

**Examples:**
- Ratio: 1.001, Holding: CBBTC → **HOLD** (0.1% spread, neutral band)
- Ratio: 0.999, Holding: WBTC → **HOLD** (0.1% spread, neutral band)
- Ratio: 1.0, Holding: CBBTC → **HOLD** (perfect parity)

### 2. Above Threshold (SWAP)
If spread ≥ 0.25% AND you're holding the expensive token:
- **Action**: SWAP to cheaper token
- **Reason**: Spread is large enough to cover costs and profit

**Examples:**
- Ratio: 1.003, Holding: CBBTC → **SWAP_TO_WBTC** ✅
  - cbBTC is 0.3% cheaper, you're holding cbBTC → swap to WBTC
- Ratio: 0.997, Holding: WBTC → **SWAP_TO_CBBTC** ✅
  - cbBTC is 0.3% expensive, you're holding WBTC → swap to cbBTC

### 3. Below Threshold (HOLD)
If spread < 0.25% but outside neutral band:
- **Action**: HOLD
- **Reason**: Spread not large enough to cover transaction costs

**Examples:**
- Ratio: 1.002, Holding: CBBTC → **HOLD** (0.2% spread, below 0.25% threshold)
- Ratio: 0.998, Holding: WBTC → **HOLD** (0.2% spread, below 0.25% threshold)

### 4. Wrong Holding (HOLD)
If spread ≥ 0.25% but you're already holding the cheaper token:
- **Action**: HOLD
- **Reason**: You're already in the optimal position

**Examples:**
- Ratio: 1.003, Holding: WBTC → **HOLD** (cbBTC cheaper, but you're holding WBTC - already optimal)
- Ratio: 0.997, Holding: CBBTC → **HOLD** (cbBTC expensive, but you're holding cbBTC - already optimal)

### 5. Kill-Switch (HOLD)
If spread > 1.00%:
- **Action**: HOLD (skip all trades)
- **Reason**: Possible depeg or market anomaly, too risky

**Examples:**
- Ratio: 1.02, Holding: CBBTC → **HOLD** (kill-switch: 2% spread)
- Ratio: 0.98, Holding: WBTC → **HOLD** (kill-switch: 2% spread)

## Complete Scenario Table

| Ratio | Spread | Holding | Action | Reason |
|-------|--------|---------|--------|--------|
| 1.02 | +2.0% | CBBTC | HOLD | Kill-switch (extreme spread) |
| 1.003 | +0.3% | CBBTC | **SWAP_TO_WBTC** ✅ | Above threshold, swap to cheaper |
| 1.0025 | +0.25% | CBBTC | **SWAP_TO_WBTC** ✅ | At threshold, swap to cheaper |
| 1.002 | +0.2% | CBBTC | HOLD | Below threshold |
| 1.001 | +0.1% | CBBTC | HOLD | Neutral band |
| 1.0 | 0% | CBBTC | HOLD | Perfect parity |
| 0.999 | -0.1% | WBTC | HOLD | Neutral band |
| 0.998 | -0.2% | WBTC | HOLD | Below threshold |
| 0.9975 | -0.25% | WBTC | **SWAP_TO_CBBTC** ✅ | At threshold, swap to cheaper |
| 0.997 | -0.3% | WBTC | **SWAP_TO_CBBTC** ✅ | Above threshold, swap to cheaper |
| 0.98 | -2.0% | WBTC | HOLD | Kill-switch (extreme spread) |
| 1.003 | +0.3% | WBTC | HOLD | Already holding cheaper token |
| 0.997 | -0.3% | CBBTC | HOLD | Already holding cheaper token |

## Profitability Analysis

### Transaction Costs (Lite API)
- Network fees: ~0.004-0.024%
- Slippage: 0.01%
- **Total: ~0.03%**

### Minimum Profitable Spread
- **Threshold**: 0.25%
- **Costs**: ~0.03%
- **Net Profit**: ~0.22% per swap

### Example Trade Flow

**Scenario**: Ratio = 1.003 (cbBTC 0.3% cheaper), Holding: CBBTC

1. **Detect**: Spread 0.3% > threshold 0.25%
2. **Decision**: SWAP_TO_WBTC
3. **Execute**: Swap 50% of cbBTC to WBTC
4. **Result**: 
   - Get ~0.3% more BTC (from better rate)
   - Pay ~0.03% in costs
   - **Net gain: ~0.27%**

5. **Wait**: Monitor for spread to close
6. **Reverse**: When ratio < 0.9975, swap back to cbBTC
7. **Result**: Another ~0.27% gain
8. **Total**: ~0.54% gain from one cycle

## Key Takeaways

✅ **Swap when:**
- Spread ≥ 0.25% AND you're holding the expensive token
- This ensures you capture the spread while covering costs

⏸️ **Hold when:**
- Spread ≤ 0.10% (neutral band - too small)
- Spread < 0.25% (below threshold - not profitable)
- Spread ≥ 0.25% but you're already holding the cheaper token
- Spread > 1.00% (kill-switch - possible depeg)

🎯 **Goal**: Gradually grow BTC stack by repeatedly swapping to the cheaper wrapper when spreads are profitable.

