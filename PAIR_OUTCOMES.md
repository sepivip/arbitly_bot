# All Possible Outcomes for BTC and TSLA Pairs

## Overview
Both pairs use the same mean reversion strategy with identical thresholds:
- **Upper Threshold**: 0.25% (0.0025)
- **Lower Threshold**: 0.25% (0.0025)
- **Neutral Band**: 0.1% (0.001)
- **Extreme Spread Threshold**: 1.0% (0.01)
- **Min Trade Amount**: 0.001 tokens
- **Max Consecutive Errors**: 5

---

## BTC Pair (cbBTC ↔ WBTC)

### Initial State Checks

#### Outcome 1: First Run - Insufficient Balance
- **Condition**: `totalBalance < 0.001 BTC`
- **Action**: Log warning, return early
- **Database**: Activity log entry: `"[BTC] Insufficient balance: X < 0.001"`
- **State**: Not created (no state record)

#### Outcome 2: First Run - Sufficient Balance
- **Condition**: `totalBalance >= 0.001 BTC`
- **Action**: Create initial state, log "Bot started"
- **Database**: 
  - State created with `initialBalance = totalBalance`
  - Activity log: `"[BTC] Bot started"`

#### Outcome 3: No Balance Found
- **Condition**: `cbBalance === 0 && wbBalance === 0`
- **Action**: Throw error, increment consecutive errors
- **Database**: 
  - State updated with error status
  - Activity log: `"[BTC] Error in iteration #X: No BTC balance found"`

---

### Balance Determination

#### Outcome 4: Holding cbBTC
- **Condition**: `cbBalance >= wbBalance`
- **Current Token**: cbBTC
- **Quote Direction**: cbBTC → WBTC
- **Ratio Calculation**: `ratio = swapOutAmount / swapInAmount` (WBTC/cbBTC)

#### Outcome 5: Holding WBTC
- **Condition**: `wbBalance > cbBalance`
- **Current Token**: WBTC
- **Quote Direction**: WBTC → cbBTC
- **Ratio Calculation**: `ratio = swapInAmount / swapOutAmount` (WBTC/cbBTC)

---

### Quote & Decision Outcomes (Holding cbBTC)

#### Outcome 6: Ratio > 1.0025 (cbBTC is 0.25%+ cheaper)
- **Condition**: `ratio >= 1.0025` (e.g., 1 cbBTC → 1.0025 WBTC)
- **Decision**: `SWAP`
- **Action**: Swap cbBTC → WBTC
- **Logic**: Get MORE WBTC tokens (accumulate tokens)

#### Outcome 7: Ratio < 0.9975 (cbBTC is 0.25%+ expensive)
- **Condition**: `ratio <= 0.9975` (e.g., 1 cbBTC → 0.9975 WBTC)
- **Decision**: `HOLD`
- **Action**: No swap (would lose tokens)
- **Logic**: Wait for better opportunity

#### Outcome 8: Ratio between 0.9975 and 1.0025 (Neutral Zone)
- **Condition**: `0.9975 < ratio < 1.0025`
- **Decision**: `HOLD`
- **Action**: No swap
- **Logic**: Spread too small to be profitable after fees

#### Outcome 9: Ratio exactly 1.0 (Perfect Parity)
- **Condition**: `ratio === 1.0`
- **Decision**: `HOLD`
- **Action**: No swap
- **Logic**: No arbitrage opportunity

---

### Quote & Decision Outcomes (Holding WBTC)

#### Outcome 10: Ratio > 1.0025 (cbBTC is cheaper, so WBTC is expensive)
- **Condition**: `ratio >= 1.0025` (e.g., 1 cbBTC → 1.0025 WBTC means 1 WBTC → ~0.9975 cbBTC)
- **Decision**: `HOLD`
- **Action**: No swap (holding expensive token, but can't swap to cheaper one)
- **Logic**: Would lose tokens swapping WBTC → cbBTC

#### Outcome 11: Ratio < 0.9975 (cbBTC is expensive, so WBTC is cheaper)
- **Condition**: `ratio <= 0.9975` (e.g., 1 cbBTC → 0.9975 WBTC means 1 WBTC → ~1.0025 cbBTC)
- **Decision**: `SWAP`
- **Action**: Swap WBTC → cbBTC
- **Logic**: Get MORE cbBTC tokens (accumulate tokens)

#### Outcome 12: Ratio between 0.9975 and 1.0025 (Neutral Zone)
- **Condition**: `0.9975 < ratio < 1.0025`
- **Decision**: `HOLD`
- **Action**: No swap
- **Logic**: Spread too small

---

### Risk Control Outcomes

#### Outcome 13: Extreme Spread Detected
- **Condition**: `actualSpread > 0.01` (1.0%)
- **Action**: Kill-switch activated, return early
- **Database**: Activity log: `"[BTC] Kill-switch: Extreme spread detected (X%)"`
- **State**: Updated with current iteration, no swap executed

#### Outcome 14: Trade Amount Below Minimum
- **Condition**: `amountToTrade < 0.001`
- **Action**: Log warning, return early
- **Database**: Activity log: `"[BTC] Trade amount (X) below minimum"`
- **State**: Updated, no swap executed

---

### Swap Execution Outcomes (DRY_RUN mode)

#### Outcome 15: Dry Run - Successful Swap Simulation
- **Condition**: `DRY_RUN === true` && `action.type === "SWAP"`
- **Action**: Simulate swap, calculate estimated gain
- **Database**: 
  - Trade record: `type: "DRY_RUN_SWAP"`, `gain: estimatedGain`
  - Activity log: `"[BTC][DRY RUN] Would swap X cbBTC → Y WBTC"`
- **State**: Updated with new iteration

#### Outcome 16: Dry Run - No Swap (HOLD)
- **Condition**: `DRY_RUN === true` && `action.type === "HOLD"`
- **Action**: No swap, just update state
- **Database**: State updated, no trade record

---

### Swap Execution Outcomes (LIVE mode)

#### Outcome 17: Live Swap - Success
- **Condition**: `DRY_RUN === false` && `action.type === "SWAP"` && swap succeeds
- **Action**: Execute swap via Jupiter, refresh balances
- **Database**: 
  - Trade record: `type: "SWAP"`, `signature: txSignature`, `gain: actualGain`
  - Activity log: `"[BTC] Swap executed: X → Y (+Z) | TX: signature"`
- **State**: Updated with new balances and iteration

#### Outcome 18: Live Swap - Failure
- **Condition**: `DRY_RUN === false` && swap fails
- **Action**: Catch error, increment consecutive errors
- **Database**: 
  - Activity log: `"[BTC] Swap failed: error message"`
  - State updated with error count
- **Next**: If `consecutiveErrors >= 5`, kill-switch activated

#### Outcome 19: Kill-Switch - Too Many Errors
- **Condition**: `consecutiveErrors >= 5`
- **Action**: Stop trading, log warning
- **Database**: 
  - Activity log: `"[BTC] Kill-switch: Too many consecutive errors (5/5)"`
  - State: `status: "error"`

---

### Error Handling Outcomes

#### Outcome 20: General Error in Iteration
- **Condition**: Any unhandled error (network, API, etc.)
- **Action**: Catch error, increment consecutive errors
- **Database**: 
  - Activity log: `"[BTC] Error in iteration #X: error message"`
  - State updated with error status if `consecutiveErrors >= 5`
- **State**: `status: "error"` if too many errors, otherwise `"running"`

---

## TSLA Pair (TSLAx ↔ TSLAr)

### All outcomes are identical to BTC pair, with these substitutions:

| BTC Term | TSLA Term |
|----------|-----------|
| cbBTC | TSLAx |
| WBTC | TSLAr |
| BTC | TSLA |
| `[BTC]` | `[TSLA]` |

### Key Differences:
- **Token Addresses**: 
  - TSLAx: `XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB`
  - TSLAr: `FJug3z58gssSTDhVNkTse5fP8GRZzuidf9SRtfB2RhDe`
- **Pair ID**: `"TSLA"` instead of `"BTC"`
- **Database**: Separate state record with `pair = 'TSLA'`

### Example TSLA Outcomes:

#### Outcome 21: TSLAx is 0.25%+ cheaper (ratio > 1.0025)
- **Condition**: Holding TSLAx, `ratio >= 1.0025`
- **Decision**: `SWAP`
- **Action**: Swap TSLAx → TSLAr
- **Example**: 1 TSLAx → 1.0025 TSLAr (gain +0.25% more tokens)

#### Outcome 22: TSLAr is 0.25%+ cheaper (ratio < 0.9975)
- **Condition**: Holding TSLAr, `ratio <= 0.9975`
- **Decision**: `SWAP`
- **Action**: Swap TSLAr → TSLAx
- **Example**: 1 TSLAr → ~1.0025 TSLAx (gain +0.25% more tokens)

---

## Summary Table

| Outcome | BTC Pair | TSLA Pair | Decision | Action |
|---------|----------|-----------|----------|--------|
| Insufficient balance | ✅ | ✅ | - | Log warning, return |
| First run success | ✅ | ✅ | - | Create state |
| No balance found | ✅ | ✅ | - | Error, increment errors |
| Holding token1, ratio > 1.0025 | cbBTC → WBTC | TSLAx → TSLAr | SWAP | Execute swap |
| Holding token1, ratio < 0.9975 | cbBTC → WBTC | TSLAx → TSLAr | HOLD | No swap |
| Holding token1, neutral zone | cbBTC → WBTC | TSLAx → TSLAr | HOLD | No swap |
| Holding token2, ratio > 1.0025 | WBTC → cbBTC | TSLAr → TSLAx | HOLD | No swap |
| Holding token2, ratio < 0.9975 | WBTC → cbBTC | TSLAr → TSLAx | SWAP | Execute swap |
| Holding token2, neutral zone | WBTC → cbBTC | TSLAr → TSLAx | HOLD | No swap |
| Extreme spread | ✅ | ✅ | - | Kill-switch |
| Trade too small | ✅ | ✅ | - | Log warning |
| Dry run swap | ✅ | ✅ | SWAP | Simulate swap |
| Live swap success | ✅ | ✅ | SWAP | Execute swap |
| Live swap failure | ✅ | ✅ | SWAP | Error, increment errors |
| Too many errors | ✅ | ✅ | - | Kill-switch |
| General error | ✅ | ✅ | - | Error handling |

---

## Decision Matrix

### When Holding Token1 (cbBTC or TSLAx):

| Ratio Range | Decision | Reason |
|-------------|----------|--------|
| ratio >= 1.0025 | SWAP | Token1 is 0.25%+ cheaper, get more token2 |
| 0.9975 < ratio < 1.0025 | HOLD | Neutral zone, spread too small |
| ratio <= 0.9975 | HOLD | Token1 is expensive, would lose tokens |

### When Holding Token2 (WBTC or TSLAr):

| Ratio Range | Decision | Reason |
|-------------|----------|--------|
| ratio >= 1.0025 | HOLD | Token1 is cheaper, but we hold token2 (would lose) |
| 0.9975 < ratio < 1.0025 | HOLD | Neutral zone, spread too small |
| ratio <= 0.9975 | SWAP | Token1 is expensive, so token2 is cheaper, get more token1 |

---

## Notes

1. **Both pairs run independently** - Each has its own state, iteration counter, and error tracking
2. **Same thresholds apply** - Both use identical configuration values
3. **Separate database records** - Each pair has its own `bot_state` record with `pair = 'BTC'` or `pair = 'TSLA'`
4. **Parallel execution** - Both pairs are processed in parallel during each bot iteration
5. **Independent error handling** - Errors in one pair don't affect the other

