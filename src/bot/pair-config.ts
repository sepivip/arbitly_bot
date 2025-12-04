/**
 * Trading pair configurations
 */

import { TOKENS } from "../constant/address";

export interface PairConfig {
  pair: string;
  token1: typeof TOKENS.CBBTC;
  token2: typeof TOKENS.WBTC;
  token1Symbol: string;
  token2Symbol: string;
}

export const PAIRS: Record<string, PairConfig> = {
  BTC: {
    pair: 'BTC',
    token1: TOKENS.CBBTC,
    token2: TOKENS.WBTC,
    token1Symbol: 'cbBTC',
    token2Symbol: 'WBTC',
  },
  TSLA: {
    pair: 'TSLA',
    token1: TOKENS.TSLAX,
    token2: TOKENS.TSLAR,
    token1Symbol: 'TSLAx',
    token2Symbol: 'TSLAr',
  },
};

