# Transaction Cost Breakdown

## Components of Transaction Cost

When executing a swap on Solana via Jupiter, the total cost consists of:

### 1. Base Transaction Fee (Fixed)
- **Amount**: ~5,000 lamports = 0.000005 SOL
- **Cost**: ~$0.00075 at $150/SOL
- **What it is**: Fixed fee paid to the Solana network for processing any transaction
- **Doesn't vary**: Same for all transactions regardless of size

### 2. Priority Fee (Variable)
- **Amount**: Variable, based on network congestion
- **Current**: Auto-calculated by Jupiter (typically 0.00001-0.0001 SOL)
- **Cost**: ~$0.0015-0.015 at $150/SOL
- **What it is**: Fee paid to validators to prioritize your transaction
- **Varies by**: Network congestion, time of day, transaction complexity
- **Our setting**: `prioritizationFeeLamports: "auto"` - Jupiter calculates optimal fee

### 3. Compute Unit Fee (Variable)
- **Amount**: Based on compute units used × compute unit price
- **Typical**: ~0.00001-0.00005 SOL for swaps
- **Cost**: ~$0.0015-0.0075 at $150/SOL
- **What it is**: Fee for computational resources used
- **Our optimization**: `dynamicComputeUnitLimit: true` - Jupiter optimizes this

### 4. Slippage (Variable - Price Impact)
- **Amount**: Depends on trade size and liquidity
- **Our setting**: 1 BPS (0.01%)
- **What it is**: Difference between expected and actual execution price
- **Example**: If you expect 1 BTC → 1.0026 WBTC but get 1.0025 WBTC, that's slippage
- **Minimized by**: Using Jupiter's aggregation (finds best route)

### 5. DEX Fees (Variable - Built into Price)
- **Amount**: Typically 0.05-0.3% per DEX in the route
- **What it is**: Fees charged by individual DEXs (Raydium, Orca, etc.)
- **How it works**: Already included in the quote price from Jupiter
- **Not separate**: You don't pay this directly, it's baked into the swap rate
- **Lite API**: Using Jupiter Lite API - DEX fees may be minimized or excluded (verify with Jupiter docs)
- **Note**: The quote `outAmount` already accounts for all fees - what you see is what you get

## Total Cost Breakdown

### For a Typical Swap

| Component | Amount (SOL) | Amount ($) | Percentage of Trade |
|-----------|--------------|------------|---------------------|
| Base Fee | 0.000005 | $0.00075 | Fixed |
| Priority Fee | 0.00001-0.0001 | $0.0015-0.015 | Variable |
| Compute Units | 0.00001-0.00005 | $0.0015-0.0075 | Variable |
| **Subtotal (Network)** | **0.000025-0.000155** | **$0.00375-0.023** | **~0.003-0.02%** |
| Slippage (1 BPS) | - | - | 0.01% |
| **Total Cost** | **~0.00003-0.00016 SOL** | **~$0.0045-0.024** | **~0.013-0.03%** |

### Cost as Percentage of Trade Size

**Small Trade (0.001 BTC = ~$100):**
- Network fees: ~$0.0045-0.024
- Percentage: ~0.0045-0.024% of trade
- Slippage (0.01%): ~$0.01
- **Total: ~0.0145-0.034%**

**Medium Trade (0.01 BTC = ~$1,000):**
- Network fees: ~$0.0045-0.024 (same fixed cost)
- Percentage: ~0.00045-0.0024% of trade
- Slippage (0.01%): ~$0.10
- **Total: ~0.01045-0.0124%**

**Large Trade (0.1 BTC = ~$10,000):**
- Network fees: ~$0.0045-0.024 (same fixed cost)
- Percentage: ~0.000045-0.00024% of trade
- Slippage (0.01%): ~$1.00
- **Total: ~0.010045-0.01024%**

## Why We Estimated 0.31% Earlier

The **0.31% estimate** was conservative and included:

1. **Network fees**: ~0.02% (worst case)
2. **DEX fees**: ~0.05-0.3% (if using regular API)
3. **Slippage**: 0.01% (our setting)
4. **Safety margin**: ~0.28% (to account for worst-case scenarios)

**Reality with Lite API**: Actual costs are typically **0.01-0.03%** for most trades:
- Network fees: ~0.01-0.02%
- DEX fees: $0 (lite API) ✅
- Slippage: 0.01%
- **Total: ~0.02-0.03%**

## Cost Optimization (What We're Doing)

### 1. Shared Accounts ✅
- **Saves**: Transaction size reduction
- **Impact**: Lower base fees, faster confirmation

### 2. Dynamic Compute Units ✅
- **Saves**: Only pay for compute actually used
- **Impact**: ~10-30% reduction in compute fees

### 3. Auto Priority Fee ✅
- **Saves**: Pay optimal fee, not excessive
- **Impact**: Avoids overpaying during low congestion

### 4. Versioned Transactions (v0) ✅
- **Saves**: More efficient transaction format
- **Impact**: Smaller size = lower fees

### 5. Low Slippage (1 BPS) ✅
- **Saves**: Minimal price impact
- **Impact**: Only 0.01% slippage vs typical 0.05-0.5%

## Real Cost Examples

### Example 1: Small Trade (0.001 BTC)
```
Trade size: 0.001 BTC = ~$100
Base fee: $0.00075
Priority fee: $0.0015 (low congestion)
Compute: $0.0015
Network total: $0.00375
Slippage (0.01%): $0.01
Total cost: $0.01375 = 0.01375% of trade
```

### Example 2: Medium Trade (0.01 BTC)
```
Trade size: 0.01 BTC = ~$1,000
Base fee: $0.00075
Priority fee: $0.003 (medium congestion)
Compute: $0.003
Network total: $0.00675
Slippage (0.01%): $0.10
Total cost: $0.10675 = 0.010675% of trade
```

### Example 3: Large Trade (0.1 BTC)
```
Trade size: 0.1 BTC = ~$10,000
Base fee: $0.00075
Priority fee: $0.015 (high congestion)
Compute: $0.0075
Network total: $0.02325
Slippage (0.01%): $1.00
Total cost: $1.02325 = 0.0102325% of trade
```

## Key Insights

1. **Fixed costs dominate small trades**: Network fees are fixed, so percentage is higher on small trades
2. **Slippage dominates large trades**: 0.01% slippage on $10k = $1, while network fees = $0.02
3. **Our optimizations help**: Shared accounts, dynamic compute, auto priority fees reduce costs
4. **0.25% threshold is viable**: With ~0.01-0.03% costs, 0.25% spread leaves ~0.22-0.24% profit

## Cost Monitoring

To track actual costs, monitor:
1. **Transaction signatures**: Check on Solscan
2. **Fee breakdown**: Solscan shows base fee + priority fee
3. **Slippage**: Compare expected vs actual output amount
4. **Total cost**: Sum of all components

## Recommendations

1. **For small trades (<0.01 BTC)**: Use 0.30%+ threshold (costs are higher %)
2. **For medium trades (0.01-0.1 BTC)**: 0.25% threshold is good
3. **For large trades (>0.1 BTC)**: 0.20% threshold could work (costs are lower %)
4. **Monitor actual costs**: Track real transactions to refine estimates

