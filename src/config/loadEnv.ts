import { config } from "dotenv";
import { getEnv, requireEnv } from "./netlify-env";

// Only load dotenv in local development (not in Netlify)
// Check if we're in Netlify environment (Netlify global is only available in Netlify Functions)
if (typeof (globalThis as any).Netlify === 'undefined') {
  config();
}

// Lazy getters to avoid errors at module load time
function getPrivateKey() {
  return requireEnv('PRIVATE_KEY');
}

function getMainnetRPC() {
  return requireEnv('MAINNET_RPC');
}

function getUpperAmountWithDecimal() {
  return parseInt(getEnv('UPPER_AMOUNT_WITH_DECIMAL') || "0");
}

// Export getters (will be called when actually needed)
export const privateKey = getPrivateKey();
export const mainnetPRC = getMainnetRPC();
export const upperAmountWithDecimal = getUpperAmountWithDecimal();