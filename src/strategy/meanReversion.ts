import { Holding, Action, MeanReversionConfig } from "./types";

/**
 * Decides action based on direct quote ratio
 * 
 * Goal: Accumulate MORE BTC TOKENS by swapping to the cheaper wrapper
 * 
 * @param ratio - Ratio from direct quote (cbBTC -> WBTC): outAmount/inAmount
 *                If ratio > 1: cbBTC is cheaper (you get MORE WBTC tokens per cbBTC)
 *                If ratio < 1: cbBTC is more expensive (you get LESS WBTC tokens per cbBTC)
 * @param holding - Current holding
 * @param cfg - Configuration thresholds
 * 
 * Strategy:
 * - When cbBTC is cheaper (ratio > 1): Swap cbBTC -> WBTC to get MORE WBTC tokens
 * - When cbBTC is expensive (ratio < 1): Swap WBTC -> cbBTC to get MORE cbBTC tokens
 * - Goal is token accumulation, not dollar value
 */
export function decideAction(
  ratio: number,
  holding: Holding,
  cfg: MeanReversionConfig
): Action {
  // Neutral zone - spread too small to be profitable
  if (Math.abs(ratio - 1) <= cfg.neutralBand) {
    return { type: "HOLD" };
  }

  // Rule: Only swap if we can get MORE than threshold (0.15%) more tokens
  
  // cbBTC is cheaper (ratio > 1): Swap cbBTC -> WBTC to get MORE WBTC tokens
  // Example: ratio = 1.0015 means 1 cbBTC -> 1.0015 WBTC (gain +0.15% more tokens)
  if (ratio >= 1 + cfg.upperThreshold && holding === "CBBTC") {
    return { type: "SWAP_TO_WBTC" };
  }

  // cbBTC is expensive (ratio < 1): Swap WBTC -> cbBTC to get MORE cbBTC tokens
  // Example: ratio = 0.9985 means 1 cbBTC -> 0.9985 WBTC, so 1 WBTC -> ~1.0015 cbBTC (gain +0.15% more tokens)
  if (ratio <= 1 - cfg.lowerThreshold && holding === "WBTC") {
    return { type: "SWAP_TO_CBBTC" };
  }

  // If we can't get MORE tokens (above threshold), hold
  return { type: "HOLD" };
}

export const defaultConfig: MeanReversionConfig = {
  upperThreshold: 0.0025, // 0.25% (lowered from 0.3% for more trading opportunities)
  lowerThreshold: 0.0025, // 0.25% (lowered from 0.3% for more trading opportunities)
  neutralBand: 0.001, // 0.1%
};

