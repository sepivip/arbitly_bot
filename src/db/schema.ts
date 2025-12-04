/**
 * Database schema for Neon PostgreSQL
 */

import { pgTable, text, numeric, timestamp, boolean, serial } from 'drizzle-orm/pg-core';

export const trades = pgTable('trades', {
  id: serial('id').primaryKey(),
  timestamp: timestamp('timestamp').defaultNow().notNull(),
  pair: text('pair').notNull(), // 'BTC' or 'TSLA'
  type: text('type').notNull(), // 'SWAP', 'DRY_RUN_SWAP'
  from: text('from').notNull(), // 'CBBTC', 'WBTC', 'TSLAx', 'TSLAr'
  to: text('to').notNull(), // 'CBBTC', 'WBTC', 'TSLAx', 'TSLAr'
  amount: numeric('amount', { precision: 20, scale: 8 }).notNull(),
  gain: numeric('gain', { precision: 20, scale: 8 }).notNull(),
  signature: text('signature'), // Transaction signature
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const activities = pgTable('activities', {
  id: serial('id').primaryKey(),
  timestamp: timestamp('timestamp').defaultNow().notNull(),
  message: text('message').notNull(),
  type: text('type').notNull(), // 'info', 'success', 'warning', 'error'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const botState = pgTable('bot_state', {
  id: serial('id').primaryKey(),
  pair: text('pair').notNull(), // 'BTC' or 'TSLA'
  status: text('status').notNull(), // 'running', 'stopped', 'error'
  startTime: timestamp('start_time').notNull(),
  iteration: numeric('iteration').notNull(),
  holding: text('holding').notNull(), // 'CBBTC', 'WBTC', 'TSLAx', 'TSLAr'
  token1Balance: numeric('token1_balance', { precision: 20, scale: 8 }).notNull(), // cbBTC or TSLAx
  token2Balance: numeric('token2_balance', { precision: 20, scale: 8 }).notNull(), // WBTC or TSLAr
  totalBalance: numeric('total_balance', { precision: 20, scale: 8 }).notNull(),
  initialBalance: numeric('initial_balance', { precision: 20, scale: 8 }).notNull(),
  ratio: numeric('ratio', { precision: 20, scale: 10 }).notNull(),
  spread: numeric('spread', { precision: 20, scale: 10 }).notNull(),
  action: text('action').notNull(),
  consecutiveErrors: numeric('consecutive_errors').notNull(),
  lastUpdate: timestamp('last_update').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

