import { Connection, Keypair } from "@solana/web3.js";
import { mainnetPRC, privateKey } from "./loadEnv";

// Lazy initialization to avoid module load errors with @coral-xyz/anchor
let _connection: Connection | null = null;
let _payer: Keypair | null = null;
let _bs58: any = null;

async function getBs58() {
  if (!_bs58) {
    // Use dynamic import to avoid bundling issues
    const bytesModule = await import("@coral-xyz/anchor/dist/cjs/utils/bytes.js");
    _bs58 = bytesModule.bs58;
  }
  return _bs58;
}

// Initialize connection and payer lazily
async function initialize() {
  if (!_connection || !_payer) {
    _connection = new Connection(mainnetPRC, "processed");
    const bs58Module = await getBs58();
    _payer = Keypair.fromSecretKey(bs58Module.decode(privateKey));
  }
  return { connection: _connection, payer: _payer };
}

// Export async getters
export async function getConnection(): Promise<Connection> {
  const { connection } = await initialize();
  return connection;
}

export async function getPayer(): Promise<Keypair> {
  const { payer } = await initialize();
  return payer;
}

// Export initialization function
export async function initConnectionAndPayer() {
  return initialize();
}