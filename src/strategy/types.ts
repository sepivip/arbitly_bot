export type Holding = "CBBTC" | "WBTC";

export type Action =
  | { type: "HOLD" }
  | { type: "SWAP" };

export interface MeanReversionConfig {
  upperThreshold: number; // e.g. 0.003 for +0.3%
  lowerThreshold: number; // e.g. 0.003 for -0.3%
  neutralBand: number; // e.g. 0.001 for ±0.1%
}

