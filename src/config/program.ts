import { Connection, Keypair } from "@solana/web3.js";
import { mainnetPRC, privateKey } from "./loadEnv";

// Import anchor modules using createRequire for CommonJS compatibility
import { createRequire } from "module";
const require = createRequire(import.meta.url);

let NodeWallet: any;
let bs58: any;

try {
  // Use require for CommonJS modules to avoid ES module bundling issues
  NodeWallet = require("@coral-xyz/anchor/dist/cjs/nodewallet").default;
  bs58 = require("@coral-xyz/anchor/dist/cjs/utils/bytes").bs58;
} catch (error: any) {
  console.error("Failed to load anchor modules with require:", error.message);
  // Fallback to dynamic import
  const anchorModule = await import("@coral-xyz/anchor/dist/cjs/nodewallet.js");
  const bytesModule = await import("@coral-xyz/anchor/dist/cjs/utils/bytes.js");
  NodeWallet = anchorModule.default;
  bs58 = bytesModule.bs58;
}

// Create connection and payer (will throw if env vars not set, which is expected)
let connection: Connection;
let payer: Keypair;

try {
  connection = new Connection(mainnetPRC, "processed");
  payer = Keypair.fromSecretKey(bs58.decode(privateKey));
} catch (error: any) {
  console.error("Failed to initialize connection/payer:", error.message);
  // Re-throw with more context
  throw new Error(`Failed to initialize Solana connection: ${error.message}`);
}

export {
    payer,
    connection
}