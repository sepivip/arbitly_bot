import { Connection, Keypair } from "@solana/web3.js";
import { mainnetPRC, privateKey } from "./loadEnv";

// Import from main package instead of deep imports to avoid bundling issues
import { AnchorProvider } from "@coral-xyz/anchor";
import { bs58 } from "@coral-xyz/anchor";

// Initialize bs58 lazily
async function getBs58() {
  if (!bs58) {
    try {
      const bytesModule = await import("@coral-xyz/anchor/dist/cjs/utils/bytes.js");
      bs58 = bytesModule.bs58;
    } catch (error: any) {
      // Fallback to main package
      const anchorModule = await import("@coral-xyz/anchor");
      bs58 = anchorModule.bs58 || (await import("@coral-xyz/anchor/dist/cjs/utils/bytes.js")).bs58;
    }
  }
  return bs58;
}

// Create connection and payer (will throw if env vars not set, which is expected)
let connection: Connection;
let payer: Keypair;

// Initialize lazily to avoid module load errors
async function initialize() {
  if (!connection || !payer) {
    connection = new Connection(mainnetPRC, "processed");
    const bs58Module = await getBs58();
    payer = Keypair.fromSecretKey(bs58Module.decode(privateKey));
  }
  return { connection, payer };
}

// Export getters that initialize on first use
export const getConnection = () => initialize().then(({ connection }) => connection);
export const getPayer = () => initialize().then(({ payer }) => payer);

// For backward compatibility, export as promises that resolve to the values
export const connection = initialize().then(({ connection }) => connection);
export const payer = initialize().then(({ payer }) => payer);