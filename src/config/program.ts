import { Connection, Keypair } from "@solana/web3.js";
import { mainnetPRC, privateKey } from "./loadEnv";
import bs58 from "bs58";

// Initialize connection and payer
let _connection: Connection | null = null;
let _payer: Keypair | null = null;

// Initialize connection and payer lazily
async function initialize() {
  if (!_connection || !_payer) {
    _connection = new Connection(mainnetPRC, "processed");
    _payer = Keypair.fromSecretKey(bs58.decode(privateKey));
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