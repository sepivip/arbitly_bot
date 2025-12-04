import NodeWallet from "@coral-xyz/anchor/dist/cjs/nodewallet.js";
import { bs58 } from "@coral-xyz/anchor/dist/cjs/utils/bytes.js";
import { Connection, Keypair } from "@solana/web3.js";
import { mainnetPRC, privateKey } from "./loadEnv";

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