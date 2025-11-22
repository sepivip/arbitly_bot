# Mean-Reversion Bot Logic Summary

## Goal

Accumulate **MORE BTC TOKENS** by catching spreads between wrapped BTC tokens (cbBTC ↔ WBTC). The bot assumes wrappers will balance back to parity over time.

## How It Works

### 1. Price Detection
- Fetches direct quote: cbBTC → WBTC via Jupiter Lite API
- Calculates ratio: `WBTC/cbBTC = outAmount/inAmount`
- **Ratio > 1.0**: cbBTC is **CHEAPER** (get more WBTC per cbBTC)
- **Ratio < 1.0**: cbBTC is **MORE EXPENSIVE** (get less WBTC per cbBTC)

### 2. Decision Logic
- Checks current holding (cbBTC or WBTC)
- Calculates spread: `|ratio - 1|`
- Applies thresholds to decide action

### 3. Actions
- **✅ SWAP**: When spread ≥ 0.25% AND holding expensive token
- **⏸️ HOLD**: Otherwise (below threshold, neutral band, or already optimal)

## Swap Scenarios

### Scenario A: cbBTC is CHEAPER (ratio > 1.0025)
```
Quote: 1.0 cbBTC → 1.003 WBTC
Spread: +0.3%
Holding: CBBTC
Action: SWAP_TO_WBTC ✅
Result: Get 1.003 WBTC (gain +0.003 BTC tokens)
```

### Scenario B: cbBTC is EXPENSIVE (ratio < 0.9975)
```
Quote: 1.0 cbBTC → 0.997 WBTC
Reverse: 1.0 WBTC → ~1.003 cbBTC
Spread: -0.3%
Holding: WBTC
Action: SWAP_TO_CBBTC ✅
Result: Get 1.003 cbBTC (gain +0.003 BTC tokens)
```

## Hold Scenarios

1. **Neutral Band** (spread ≤ 0.10%)
   - Too small to be profitable after costs (~0.03%)
   - Example: Ratio 1.001 → HOLD

2. **Below Threshold** (0.10% < spread < 0.25%)
   - Not large enough to cover transaction costs
   - Example: Ratio 1.002 → HOLD

3. **Already Optimal** (spread ≥ 0.25% but holding cheaper token)
   - Already in the best position
   - Example: Ratio 1.003, holding WBTC → HOLD

4. **Kill-Switch** (spread > 1.00%)
   - Possible depeg or market anomaly
   - Too risky, skip all trades
   - Example: Ratio 1.02 → HOLD 🚨

## Configuration

- **Upper Threshold**: 0.25% (trigger swap when cbBTC cheaper)
- **Lower Threshold**: 0.25% (trigger swap when cbBTC expensive)
- **Neutral Band**: ±0.10% (hold in this range)
- **Poll Interval**: 5000ms (check prices every 5 seconds)
- **Trade Fraction**: 50% (swap 50% of holding)
- **Min Trade Size**: 0.001 BTC
- **Slippage**: 0.01% (1 BPS)
- **Extreme Spread**: 1.00% (kill-switch threshold)
- **Max Errors**: 5 (before backoff)
- **Error Backoff**: 60s

## Profitability

### Transaction Costs (Lite API)
- Network fees: ~0.004-0.024%
- Slippage: 0.01%
- DEX fees: $0 (Lite API)
- **Total: ~0.03%**

### Profit per Swap
- Minimum spread: 0.25%
- Costs: ~0.03%
- **Net profit: ~0.22% per swap**

### Full Cycle Example
- Swap out at 0.3% spread → +0.27% gain
- Swap back at 0.3% spread → +0.27% gain
- **Total cycle profit: ~0.54%**

## Safety Features

1. **Extreme Spread Kill-Switch**
   - Detects spreads > 1% (possible depeg)
   - Skips all trades when triggered

2. **Error Backoff**
   - Tracks consecutive errors
   - Backs off for 60s after 5 errors
   - Prevents spam during network issues

3. **Configuration Validation**
   - Validates all parameters at startup
   - Ensures thresholds are reasonable
   - Prevents misconfiguration

4. **Minimum Trade Size**
   - Skips trades below 0.001 BTC
   - Prevents dust trades

## Execution Flow

1. Load configuration and connect to RPC
2. Check wallet balances (cbBTC & WBTC)
3. Determine current holding (whichever is larger)
4. Loop every 5 seconds:
   a. Fetch quote: cbBTC → WBTC
   b. Calculate ratio and spread
   c. Check kill-switch (spread > 1%)
   d. Decide action (swap or hold)
   e. If swap: Execute swap (50% of holding)
   f. Refresh balances
   g. Wait 5 seconds, repeat

## Key Metrics

- **Ratio** = WBTC/cbBTC (from direct quote)
- **Spread** = |ratio - 1|
- **Threshold** = 0.25% (0.0025)
- **Neutral Band** = ±0.10% (0.001)
- **Kill-Switch** = 1.00% (0.01)

## Core Principle

Always swap to the **CHEAPER wrapper** to accumulate **MORE BTC tokens**. Over time, as wrappers balance to parity, your BTC stack grows through repeated profitable swaps.

