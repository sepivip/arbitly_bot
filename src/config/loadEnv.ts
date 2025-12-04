import { config } from "dotenv";
import { getEnv, requireEnv } from "./netlify-env";

// Only load dotenv in local development (not in Netlify)
if (typeof Netlify === 'undefined') {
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