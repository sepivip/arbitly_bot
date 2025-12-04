import { config } from "dotenv";
import { getEnv, requireEnv } from "./netlify-env";

// Only load dotenv in local development (not in Netlify)
// Check if we're in Netlify environment (Netlify global is only available in Netlify Functions)
if (typeof (globalThis as any).Netlify === 'undefined') {
  config();
}

const privateKey = requireEnv('PRIVATE_KEY');
const mainnetPRC = requireEnv('MAINNET_RPC');
const upperAmountWithDecimal = parseInt(getEnv('UPPER_AMOUNT_WITH_DECIMAL') || "0");

export {
    privateKey,
    mainnetPRC,
    upperAmountWithDecimal
}