# 10 Simple Transaction Examples

Quick reference guide showing when the bot swaps and when it holds.

**Goal**: Accumulate MORE BTC TOKENS (not dollar value). The bot catches spreads between wrapped BTC tokens to slowly grow your BTC stack.

## Example 1: ✅ SWAP
```
Quote: 1.0 cbBTC → 1.003 WBTC
Ratio: 1.003 | Spread: +0.3%
Holding: CBBTC (1.0 BTC)
Action: SWAP_TO_WBTC ✅
Result: Get 1.003 WBTC (gain +0.003 BTC tokens)
Reason: cbBTC cheaper, swap to get MORE WBTC tokens
```

## Example 2: ✅ SWAP
```
Quote: 1.0 cbBTC → 0.997 WBTC
Ratio: 0.997 | Spread: -0.3%
Holding: WBTC (1.0 BTC)
Action: SWAP_TO_CBBTC ✅
Reverse Quote: 1.0 WBTC → 1.003 cbBTC
Result: Get 1.003 cbBTC (gain +0.003 BTC tokens)
Reason: cbBTC expensive, swap to get MORE cbBTC tokens
```

## Example 3: ⏸️ HOLD
```
Quote: 1.0 cbBTC → 1.002 WBTC
Ratio: 1.002 | Spread: +0.2%
Holding: CBBTC
Action: HOLD ⏸️
Reason: Spread 0.2% < threshold 0.25%, not profitable
```

## Example 4: ⏸️ HOLD
```
Quote: 1.0 cbBTC → 1.001 WBTC
Ratio: 1.001 | Spread: +0.1%
Holding: CBBTC
Action: HOLD ⏸️
Reason: Within neutral band (±0.1%), too small
```

## Example 5: ⏸️ HOLD
```
Quote: 1.0 cbBTC → 1.0 WBTC
Ratio: 1.0 | Spread: 0%
Holding: CBBTC
Action: HOLD ⏸️
Reason: Perfect parity, no spread to capture
```

## Example 6: ⏸️ HOLD
```
Quote: 1.0 cbBTC → 1.003 WBTC
Ratio: 1.003 | Spread: +0.3%
Holding: WBTC
Action: HOLD ⏸️
Reason: Already holding cheaper token (WBTC), optimal
```

## Example 7: ✅ SWAP
```
Quote: 1.0 cbBTC → 1.0025 WBTC
Ratio: 1.0025 | Spread: +0.25%
Holding: CBBTC
Action: SWAP_TO_WBTC ✅
Reason: At threshold (0.25%), just profitable
```

## Example 8: ⏸️ HOLD
```
Quote: 1.0 cbBTC → 0.998 WBTC
Ratio: 0.998 | Spread: -0.2%
Holding: WBTC
Action: HOLD ⏸️
Reason: Spread 0.2% < threshold 0.25%, not profitable
```

## Example 9: ✅ SWAP
```
Quote: 1.0 cbBTC → 0.9975 WBTC
Ratio: 0.9975 | Spread: -0.25%
Holding: WBTC (1.0 BTC)
Action: SWAP_TO_CBBTC ✅
Reverse Quote: 1.0 WBTC → 1.0025 cbBTC
Result: Get 1.0025 cbBTC (gain +0.0025 BTC tokens)
Reason: At threshold (0.25%), swap to get MORE cbBTC tokens
```

## Example 10: 🚨 HOLD (Kill-Switch)
```
Quote: 1.0 cbBTC → 1.02 WBTC
Ratio: 1.02 | Spread: +2.0%
Holding: CBBTC
Action: HOLD 🚨
Reason: Extreme spread > 1%, possible depeg - too risky
```

## Summary

- **✅ SWAP (3 examples)**: Spread ≥ 0.25% + holding expensive token
- **⏸️ HOLD (6 examples)**: Below threshold, neutral band, or already optimal
- **🚨 KILL-SWITCH (1 example)**: Extreme spread > 1%

## Key Rules

1. **Swap when**: Spread ≥ 0.25% AND you're holding the expensive token
   - Goal: Get MORE BTC tokens by swapping to the cheaper wrapper
2. **Hold when**: 
   - Spread < 0.25% (not profitable after costs)
   - Spread ≤ 0.10% (neutral band, too small)
   - Already holding the cheaper token (already optimal)
   - Spread > 1% (kill-switch, possible depeg)

## Understanding Token Accumulation

The bot's goal is to accumulate MORE BTC TOKENS, not dollar value:

- **When cbBTC is cheaper** (ratio > 1): Swap cbBTC → WBTC to get MORE WBTC tokens
- **When cbBTC is expensive** (ratio < 1): Swap WBTC → cbBTC to get MORE cbBTC tokens

Example: If you have 1.0 WBTC and ratio = 0.997 (cbBTC expensive):
- Swap 1.0 WBTC → ~1.003 cbBTC
- You now have MORE BTC tokens (1.003 vs 1.0)
- Over time, repeated swaps grow your BTC stack

