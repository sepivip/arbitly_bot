import { Action, MeanReversionConfig } from "./types";

/**
 * Decides action based on direct quote ratio (pair-agnostic)
 * 
 * Goal: Accumulate MORE tokens by swapping to the cheaper token in the pair
 * 
 * @param ratio - Ratio from direct quote (token1 -> token2): outAmount/inAmount
 *                If ratio > 1: token1 is cheaper (you get MORE token2 tokens per token1)
 *                If ratio < 1: token1 is more expensive (you get LESS token2 tokens per token1)
 * @param holdingToken1 - Whether currently holding token1 (true) or token2 (false)
 * @param cfg - Configuration thresholds
 * 
 * Strategy:
 * - When token1 is cheaper (ratio > 1): Swap token1 -> token2 to get MORE token2 tokens
 * - When token1 is expensive (ratio < 1): Swap token2 -> token1 to get MORE token1 tokens
 * - Goal is token accumulation, not dollar value
 */
export function decideAction(
  ratio: number,
  holdingToken1: boolean,
  cfg: MeanReversionConfig
): Action {
  // Neutral zone - spread too small to be profitable
  if (Math.abs(ratio - 1) <= cfg.neutralBand) {
    return { type: "HOLD" };
  }

  // Rule: Only swap if we can get MORE than threshold (0.25%) more tokens
  
  // token1 is cheaper (ratio > 1): Swap token1 -> token2 to get MORE token2 tokens
  // Example: ratio = 1.0025 means 1 token1 -> 1.0025 token2 (gain +0.25% more tokens)
  if (ratio >= 1 + cfg.upperThreshold && holdingToken1) {
    return { type: "SWAP" };
  }

  // token1 is expensive (ratio < 1): Swap token2 -> token1 to get MORE token1 tokens
  // Example: ratio = 0.9975 means 1 token1 -> 0.9975 token2, so 1 token2 -> ~1.0025 token1 (gain +0.25% more tokens)
  if (ratio <= 1 - cfg.lowerThreshold && !holdingToken1) {
    return { type: "SWAP" };
  }

  // If we can't get MORE tokens (above threshold), hold
  return { type: "HOLD" };
}

export const defaultConfig: MeanReversionConfig = {
  upperThreshold: 0.0025, // 0.25% (lowered from 0.3% for more trading opportunities)
  lowerThreshold: 0.0025, // 0.25% (lowered from 0.3% for more trading opportunities)
  neutralBand: 0.001, // 0.1%
};

