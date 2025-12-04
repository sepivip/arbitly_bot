import NodeWallet from "@coral-xyz/anchor/dist/cjs/nodewallet.js";
import { bs58 } from "@coral-xyz/anchor/dist/cjs/utils/bytes.js";
import { Connection, Keypair } from "@solana/web3.js";
import { mainnetPRC, privateKey } from "./loadEnv";

// Lazy initialization to avoid errors at module load time
let _connection: Connection | null = null;
let _payer: Keypair | null = null;

function getConnection() {
  if (!_connection) {
    try {
      _connection = new Connection(mainnetPRC, "processed");
    } catch (error) {
      console.error("Failed to create connection:", error);
      throw error;
    }
  }
  return _connection;
}

function getPayer() {
  if (!_payer) {
    try {
      _payer = Keypair.fromSecretKey(bs58.decode(privateKey));
    } catch (error) {
      console.error("Failed to create payer:", error);
      throw error;
    }
  }
  return _payer;
}

// Export lazy getters
export const connection = new Proxy({} as Connection, {
  get(target, prop) {
    return getConnection()[prop as keyof Connection];
  }
});

export const payer = new Proxy({} as Keypair, {
  get(target, prop) {
    return getPayer()[prop as keyof Keypair];
  }
});