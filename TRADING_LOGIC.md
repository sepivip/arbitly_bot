# Trading Logic & Thresholds

## Minimum Margin Before Swap

### Current Thresholds

The bot uses a **mean-reversion strategy** with the following thresholds:

| Threshold | Value | Meaning |
|-----------|-------|---------|
| **Upper Threshold** | 0.3% (0.003) | Swap when cbBTC is **cheaper** by this amount |
| **Lower Threshold** | 0.3% (0.003) | Swap when cbBTC is **expensive** by this amount |
| **Neutral Band** | 0.1% (0.001) | Hold when spread is within this band |

### How It Works

The bot calculates the **ratio** from Jupiter quotes:
- **Ratio** = `outAmount / inAmount` (from cbBTC → WBTC quote)
- **Spread** = `(1 - ratio) * 100%`

**Decision Logic:**

1. **If ratio ≥ 1.003** (cbBTC is 0.3%+ cheaper) AND holding cbBTC:
   - ✅ **SWAP_TO_WBTC** - Sell cbBTC, buy WBTC

2. **If ratio ≤ 0.997** (cbBTC is 0.3%+ expensive) AND holding WBTC:
   - ✅ **SWAP_TO_CBBTC** - Sell WBTC, buy cbBTC

3. **If ratio is between 0.999 and 1.001** (within 0.1%):
   - ⏸️ **HOLD** - Prices are aligned, no action

4. **If ratio is between thresholds** (0.997-0.999 or 1.001-1.003):
   - ⏸️ **HOLD** - Spread exists but below threshold

### Example Scenarios

**Scenario 1: cbBTC is cheaper**
```
Quote: 1 cbBTC → 1.004 WBTC
Ratio: 1.004
Spread: -0.4% (cbBTC is cheaper)
Holding: cbBTC
Action: ✅ SWAP_TO_WBTC (ratio 1.004 > 1.003 threshold)
```

**Scenario 2: cbBTC is expensive**
```
Quote: 1 cbBTC → 0.996 WBTC
Ratio: 0.996
Spread: +0.4% (cbBTC is expensive)
Holding: WBTC
Action: ✅ SWAP_TO_CBBTC (ratio 0.996 < 0.997 threshold)
```

**Scenario 3: Prices aligned**
```
Quote: 1 cbBTC → 1.0005 WBTC
Ratio: 1.0005
Spread: -0.05% (within neutral band)
Holding: cbBTC
Action: ⏸️ HOLD (within 0.1% neutral band)
```

**Scenario 4: Small spread, below threshold**
```
Quote: 1 cbBTC → 1.002 WBTC
Ratio: 1.002
Spread: -0.2% (cbBTC cheaper, but below 0.3% threshold)
Holding: cbBTC
Action: ⏸️ HOLD (spread too small to justify swap)
```

### Why 0.3% Threshold?

- **Transaction costs**: ~0.00002-0.0001 SOL per swap (~$0.003-0.015)
- **Slippage**: 0.01% (1 BPS)
- **Total cost**: ~0.31% for a small trade
- **Minimum profit needed**: ~0.3% to break even
- **Safety margin**: 0.3% ensures profit after all costs

### Configuration

You can adjust thresholds in `src/strategy/meanReversion.ts`:

```typescript
export const defaultConfig: MeanReversionConfig = {
  upperThreshold: 0.003,  // 0.3% - swap when cbBTC cheaper
  lowerThreshold: 0.003,  // 0.3% - swap when cbBTC expensive
  neutralBand: 0.001,     // 0.1% - hold when within this band
};
```

## Swap Amount Decision

### Current Logic

The swap amount is calculated as:

```typescript
currentBalance = holding === "CBBTC" ? cbBalance : wbBalance
amountToTrade = currentBalance * TRADE_FRACTION
```

**Default Values:**
- **TRADE_FRACTION**: 0.5 (50% of current holding)
- **MIN_TRADE_BTC**: 0.001 BTC (minimum trade size)

### How It's Decided

1. **Get current balance** of the token you're holding
2. **Calculate trade amount**: `balance * TRADE_FRACTION`
3. **Check minimum**: Must be ≥ `MIN_TRADE_BTC` (0.001 BTC)
4. **Execute swap** if all conditions met

### Example Calculations

**Example 1: Holding 0.1 BTC in cbBTC**
```
Current balance: 0.1 BTC cbBTC
Trade fraction: 50%
Amount to trade: 0.1 * 0.5 = 0.05 BTC
Minimum check: 0.05 > 0.001 ✅
Action: Swap 0.05 BTC cbBTC → WBTC
```

**Example 2: Holding 0.0015 BTC in WBTC**
```
Current balance: 0.0015 BTC WBTC
Trade fraction: 50%
Amount to trade: 0.0015 * 0.5 = 0.00075 BTC
Minimum check: 0.00075 < 0.001 ❌
Action: Skip trade (below minimum)
```

**Example 3: Holding 0.002 BTC in cbBTC**
```
Current balance: 0.002 BTC cbBTC
Trade fraction: 50%
Amount to trade: 0.002 * 0.5 = 0.001 BTC
Minimum check: 0.001 = 0.001 ✅
Action: Swap 0.001 BTC cbBTC → WBTC
```

### Why 50% Trade Fraction?

- **Risk management**: Keeps 50% in reserve
- **Opportunity capture**: Still captures 50% of the spread
- **Flexibility**: Can swap back if spread reverses quickly
- **Balance**: Not too aggressive, not too conservative

### Why 0.001 BTC Minimum?

- **Transaction costs**: Fees are fixed, so smaller trades have higher % cost
- **Cost efficiency**: 0.001 BTC = ~$100, fees are ~0.3% of trade
- **Practical**: Below this, fees eat into profits significantly

### Configuration

Adjust via environment variables:

```env
TRADE_FRACTION=0.5      # Trade 50% of holding (0.5 = 50%)
MIN_TRADE_BTC=0.001    # Minimum 0.001 BTC per trade
```

**Trade Fraction Options:**
- `0.25` = 25% (conservative)
- `0.5` = 50% (balanced) ← **default**
- `0.75` = 75% (aggressive)
- `1.0` = 100% (all-in, not recommended)

**Minimum Trade Size:**
- `0.0001` = Very small (higher fee %)
- `0.001` = Small (balanced) ← **default**
- `0.01` = Larger (lower fee %, but needs more capital)

## Complete Decision Flow

```
1. Fetch quote: cbBTC → WBTC
2. Calculate ratio = outAmount / inAmount
3. Calculate spread = (1 - ratio) * 100%

4. Check thresholds:
   - If ratio ≥ 1.003 AND holding cbBTC → SWAP_TO_WBTC
   - If ratio ≤ 0.997 AND holding WBTC → SWAP_TO_CBBTC
   - If within 0.1% neutral band → HOLD
   - Otherwise → HOLD

5. If swap needed:
   - Get current balance
   - Calculate: amount = balance * 0.5
   - Check: amount ≥ 0.001 BTC
   - If yes → Execute swap
   - If no → Skip trade
```

## Profitability Analysis

### Break-Even Calculation

**Costs per swap:**
- Transaction fee: ~0.00005 SOL (~$0.0075)
- Slippage (1 BPS): ~0.01% of trade
- Total: ~0.31% for a 0.001 BTC trade

**Minimum profitable spread:**
- Need spread > 0.3% to be profitable
- Current threshold: 0.3% (break-even)
- Recommended: 0.4%+ for safety margin

### Expected Returns

**With 0.3% threshold:**
- Average spread captured: ~0.3%
- Transaction costs: ~0.31%
- Net profit: ~0% (break-even)

**With 0.4% threshold (recommended):**
- Average spread captured: ~0.4%
- Transaction costs: ~0.31%
- Net profit: ~0.09% per swap

**With 0.5% threshold:**
- Average spread captured: ~0.5%
- Transaction costs: ~0.31%
- Net profit: ~0.19% per swap

## Recommendations

1. **For higher profitability**: Increase thresholds to 0.4-0.5%
2. **For more trades**: Decrease thresholds to 0.2% (but watch costs)
3. **For larger trades**: Increase `MIN_TRADE_BTC` to reduce fee %
4. **For faster reversion**: Decrease `TRADE_FRACTION` to 25-30%
5. **For maximum capture**: Increase `TRADE_FRACTION` to 75% (higher risk)

