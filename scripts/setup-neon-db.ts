/**
 * Setup script for Neon database using Neon MCP
 * This script can be run to initialize the database schema
 */

import { neon } from '@neondatabase/serverless';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('❌ DATABASE_URL environment variable is required');
  process.exit(1);
}

const sql = neon(DATABASE_URL);

const schemaSQL = `
-- Trades table
CREATE TABLE IF NOT EXISTS trades (
  id SERIAL PRIMARY KEY,
  timestamp TIMESTAMP DEFAULT NOW() NOT NULL,
  type TEXT NOT NULL,
  "from" TEXT NOT NULL,
  "to" TEXT NOT NULL,
  amount NUMERIC(20, 8) NOT NULL,
  gain NUMERIC(20, 8) NOT NULL,
  signature TEXT,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Activities table
CREATE TABLE IF NOT EXISTS activities (
  id SERIAL PRIMARY KEY,
  timestamp TIMESTAMP DEFAULT NOW() NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Bot state table
CREATE TABLE IF NOT EXISTS bot_state (
  id SERIAL PRIMARY KEY,
  status TEXT NOT NULL,
  start_time TIMESTAMP NOT NULL,
  iteration NUMERIC NOT NULL,
  holding TEXT NOT NULL,
  cb_balance NUMERIC(20, 8) NOT NULL,
  wb_balance NUMERIC(20, 8) NOT NULL,
  total_btc NUMERIC(20, 8) NOT NULL,
  initial_btc NUMERIC(20, 8) NOT NULL,
  ratio NUMERIC(20, 10) NOT NULL,
  spread NUMERIC(20, 10) NOT NULL,
  action TEXT NOT NULL,
  consecutive_errors NUMERIC NOT NULL,
  last_update TIMESTAMP DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_trades_timestamp ON trades(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_activities_timestamp ON activities(timestamp DESC);
`;

async function setupDatabase() {
  try {
    console.log('🚀 Setting up Neon database schema...');
    
    // Execute schema creation - split into individual statements
    // Neon template tag function works with template literals
    const statements = schemaSQL.split(';').filter(s => s.trim().length > 0);
    
    for (const statement of statements) {
      if (statement.trim()) {
        // Use template tag function
        await sql`${statement}`;
      }
    }
    
    console.log('✅ Database schema created successfully!');
    console.log('📊 Tables created:');
    console.log('   - trades');
    console.log('   - activities');
    console.log('   - bot_state');
    console.log('   - indexes');
    
  } catch (error: any) {
    console.error('❌ Error setting up database:', error.message);
    process.exit(1);
  }
}

setupDatabase();

