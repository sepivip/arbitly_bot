# Transaction Cost Optimization Guide

## Current Optimizations

### 1. Low Slippage (1 BPS = 0.01%)
- **Default**: 1 BPS (0.01%)
- **Why**: Minimizes price impact and protects against unfavorable execution
- **Trade-off**: May cause more failed transactions if market moves quickly
- **Config**: `SLIPPAGE_BPS=1` in `.env`

### 2. Shared Accounts
- **Enabled**: `useSharedAccounts: true`
- **Why**: Reduces transaction size by reusing common accounts
- **Savings**: Smaller transactions = lower base fees
- **Trade-off**: Slightly less control, but Jupiter handles it safely

### 3. Dynamic Compute Unit Limits
- **Enabled**: `dynamicComputeUnitLimit: true`
- **Why**: Jupiter optimizes compute units automatically
- **Savings**: Only pay for compute units actually used
- **Trade-off**: None - always beneficial

### 4. Auto Priority Fees
- **Enabled**: `prioritizationFeeLamports: "auto"`
- **Why**: Jupiter calculates optimal priority fee based on network conditions
- **Savings**: Pay only what's needed for confirmation, not excessive fees
- **Trade-off**: None - adapts to network congestion

### 5. Versioned Transactions (v0)
- **Enabled**: `asLegacyTransaction: false`
- **Why**: Versioned transactions are more efficient and support lookup tables
- **Savings**: Smaller transaction size, better batching
- **Trade-off**: None - v0 is the modern standard

## Additional Cost-Saving Strategies

### 6. Use Efficient RPC Endpoint
- **Current**: Helius RPC (good)
- **Optimization**: Use dedicated RPC with low latency
- **Savings**: Faster execution = less slippage = better prices
- **Cost**: May require paid RPC (but saves on slippage)

### 7. Batch Operations (Future)
- **Idea**: If swapping multiple times, batch into one transaction
- **Savings**: Single transaction fee instead of multiple
- **Trade-off**: More complex, may not apply to mean-reversion strategy

### 8. Optimize Poll Interval
- **Current**: 5 seconds
- **Optimization**: Adjust based on market volatility
- **Savings**: Fewer unnecessary quotes = less RPC usage
- **Trade-off**: May miss opportunities if too slow

### 9. Minimum Trade Size
- **Current**: 0.001 BTC minimum
- **Why**: Smaller trades have higher fee percentage
- **Savings**: Only trade when size justifies fees
- **Config**: `MIN_TRADE_BTC=0.001` in `.env`

### 10. Trade Fraction
- **Current**: 50% of holding
- **Optimization**: Larger trades = lower fee percentage
- **Trade-off**: More capital at risk per trade
- **Config**: `TRADE_FRACTION=0.5` in `.env`

## Transaction Fee Breakdown

### Base Transaction Fee
- **Fixed**: ~5,000 lamports (0.000005 SOL) per transaction
- **Optimization**: Use versioned transactions + shared accounts = smaller size

### Priority Fee
- **Variable**: Based on network congestion
- **Current**: Auto-calculated by Jupiter
- **Optimization**: Already optimized with "auto"

### Compute Units
- **Variable**: Based on transaction complexity
- **Current**: Dynamically optimized by Jupiter
- **Optimization**: Already optimized

### Total Cost Per Swap
- **Base**: ~0.000005 SOL (fixed)
- **Priority**: ~0.00001-0.0001 SOL (varies)
- **Total**: ~0.000015-0.000105 SOL per swap (~$0.002-0.015 at $150/SOL)

## Cost Comparison

### Current Setup (Optimized)
- Slippage: 1 BPS (0.01%)
- Shared accounts: Yes
- Dynamic compute: Yes
- Auto priority: Yes
- Versioned tx: Yes
- **Estimated cost per swap**: ~0.00002-0.0001 SOL

### Unoptimized Setup
- Slippage: 50 BPS (0.5%)
- Shared accounts: No
- Fixed compute: Yes
- High priority: Yes
- Legacy tx: Yes
- **Estimated cost per swap**: ~0.00005-0.0002 SOL

**Savings**: ~50-60% reduction in transaction costs

## Recommendations

1. **Keep slippage low (1 BPS)** - Already implemented
2. **Monitor priority fees** - Consider setting max priority fee if auto is too high
3. **Use efficient RPC** - Current Helius RPC is good
4. **Optimize trade size** - Only trade when size justifies fees
5. **Consider Jito bundles** - For time-sensitive trades (may cost more but better execution)

## Environment Variables

```env
# Transaction optimization
SLIPPAGE_BPS=1                    # 1 BPS = 0.01% slippage
MIN_TRADE_BTC=0.001               # Minimum trade size
TRADE_FRACTION=0.5                 # Trade 50% of holding

# Network optimization
POLL_INTERVAL_MS=5000             # Poll interval (balance vs cost)
```

## Future Optimizations

1. **Priority Fee Caps**: Set maximum priority fee to avoid overpaying
2. **Compute Unit Limits**: Set max compute units if needed
3. **Transaction Batching**: Batch multiple swaps if strategy allows
4. **RPC Selection**: Use multiple RPCs and select fastest
5. **MEV Protection**: Use Jito bundles for critical trades

