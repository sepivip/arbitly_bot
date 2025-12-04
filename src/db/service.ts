/**
 * Database service layer for storing and retrieving bot data
 */

import { db, schema } from './client';
import { eq, desc } from 'drizzle-orm';

export interface TradeData {
  type: string;
  from: string;
  to: string;
  amount: number;
  gain: number;
  signature?: string;
}

export interface ActivityData {
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

export interface BotStateData {
  status: 'running' | 'stopped' | 'error';
  startTime: Date;
  iteration: number;
  holding: 'CBBTC' | 'WBTC';
  cbBalance: number;
  wbBalance: number;
  totalBtc: number;
  initialBtc: number;
  ratio: number;
  spread: number;
  action: string;
  consecutiveErrors: number;
}

/**
 * Store a trade in the database
 */
export async function storeTrade(trade: TradeData): Promise<void> {
  await db.insert(schema.trades).values({
    type: trade.type,
    from: trade.from,
    to: trade.to,
    amount: trade.amount.toString(),
    gain: trade.gain.toString(),
    signature: trade.signature || null,
  });
}

/**
 * Get recent trades (last N)
 * Uses raw SQL for reliability
 */
export async function getRecentTrades(limit: number = 50) {
  try {
    const { sql } = await import('./client');
    // Use template tag function (not function call) as shown in Neon Netlify Functions guide
    const rows = await sql`SELECT * FROM trades ORDER BY timestamp DESC LIMIT ${limit}`;
    
    return rows.map((trade: any) => ({
      timestamp: new Date(trade.timestamp).toISOString(),
      type: trade.type,
      from: trade.from,
      to: trade.to,
      amount: parseFloat(trade.amount),
      gain: parseFloat(trade.gain),
      signature: trade.signature || undefined,
    }));
  } catch (error: any) {
    console.error('Error getting recent trades:', error.message || error);
    return [];
  }
}

/**
 * Store an activity log entry
 */
export async function storeActivity(activity: ActivityData): Promise<void> {
  await db.insert(schema.activities).values({
    message: activity.message,
    type: activity.type,
  });
}

/**
 * Get recent activities (last N)
 * Uses raw SQL for reliability
 */
export async function getRecentActivities(limit: number = 100) {
  try {
    const { sql } = await import('./client');
    // Use template tag function (not function call) as shown in Neon Netlify Functions guide
    const rows = await sql`SELECT * FROM activities ORDER BY timestamp DESC LIMIT ${limit}`;
    
    return rows.map((activity: any) => ({
      timestamp: new Date(activity.timestamp).toISOString(),
      message: activity.message,
      type: activity.type as 'info' | 'success' | 'warning' | 'error',
    }));
  } catch (error: any) {
    console.error('Error getting recent activities:', error.message || error);
    return [];
  }
}

/**
 * Update or create bot state
 */
export async function updateBotState(state: BotStateData): Promise<void> {
  try {
    const existing = await db.select().from(schema.botState).limit(1);
    
    if (existing.length > 0) {
    // Update existing state
    await db
      .update(schema.botState)
      .set({
        status: state.status,
        startTime: state.startTime,
        iteration: state.iteration.toString(),
        holding: state.holding,
        cbBalance: state.cbBalance.toString(),
        wbBalance: state.wbBalance.toString(),
        totalBtc: state.totalBtc.toString(),
        initialBtc: state.initialBtc.toString(),
        ratio: state.ratio.toString(),
        spread: state.spread.toString(),
        action: state.action,
        consecutiveErrors: state.consecutiveErrors.toString(),
        lastUpdate: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(schema.botState.id, existing[0].id));
  } else {
    // Create new state
    await db.insert(schema.botState).values({
      status: state.status,
      startTime: state.startTime,
      iteration: state.iteration.toString(),
      holding: state.holding,
      cbBalance: state.cbBalance.toString(),
      wbBalance: state.wbBalance.toString(),
      totalBtc: state.totalBtc.toString(),
      initialBtc: state.initialBtc.toString(),
      ratio: state.ratio.toString(),
      spread: state.spread.toString(),
      action: state.action,
      consecutiveErrors: state.consecutiveErrors.toString(),
      lastUpdate: new Date(),
    });
    }
  } catch (error: any) {
    console.error('Error updating bot state:', error);
    throw error; // Re-throw to let caller handle
  }
}

/**
 * Get current bot state
 * Uses raw SQL for reliability (following Neon Netlify Functions guide)
 */
export async function getBotState(): Promise<BotStateData | null> {
  try {
    // Use raw SQL query as recommended in Neon Netlify Functions guide
    // https://neon.com/docs/guides/netlify-functions
    const { sql } = await import('./client');
    // Use template tag function (not function call)
    const rows = await sql`SELECT * FROM bot_state LIMIT 1`;
    
    if (!rows || rows.length === 0) {
      return null;
    }

    const state = rows[0];
    return {
      status: state.status as 'running' | 'stopped' | 'error',
      startTime: new Date(state.start_time),
      iteration: parseFloat(state.iteration),
      holding: state.holding as 'CBBTC' | 'WBTC',
      cbBalance: parseFloat(state.cb_balance),
      wbBalance: parseFloat(state.wb_balance),
      totalBtc: parseFloat(state.total_btc),
      initialBtc: parseFloat(state.initial_btc),
      ratio: parseFloat(state.ratio),
      spread: parseFloat(state.spread),
      action: state.action,
      consecutiveErrors: parseFloat(state.consecutive_errors),
    };
  } catch (error: any) {
    console.error('Error getting bot state:', error.message || error);
    // Return null on error to allow API to return default state
    return null;
  }
}

