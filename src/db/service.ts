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
 */
export async function getRecentTrades(limit: number = 50) {
  const results = await db
    .select()
    .from(schema.trades)
    .orderBy(desc(schema.trades.timestamp))
    .limit(limit);

  return results.map(trade => ({
    timestamp: trade.timestamp.toISOString(),
    type: trade.type,
    from: trade.from,
    to: trade.to,
    amount: parseFloat(trade.amount),
    gain: parseFloat(trade.gain),
    signature: trade.signature || undefined,
  }));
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
 */
export async function getRecentActivities(limit: number = 100) {
  const results = await db
    .select()
    .from(schema.activities)
    .orderBy(desc(schema.activities.timestamp))
    .limit(limit);

  return results.map(activity => ({
    timestamp: activity.timestamp.toISOString(),
    message: activity.message,
    type: activity.type as 'info' | 'success' | 'warning' | 'error',
  }));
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
 */
export async function getBotState(): Promise<BotStateData | null> {
  try {
    // Try Drizzle query first
    const results = await db
      .select()
      .from(schema.botState)
      .limit(1);
    
    if (results.length === 0) {
      return null;
    }

    const state = results[0];
    return {
      status: state.status as 'running' | 'stopped' | 'error',
      startTime: state.startTime,
      iteration: parseFloat(state.iteration),
      holding: state.holding as 'CBBTC' | 'WBTC',
      cbBalance: parseFloat(state.cbBalance),
      wbBalance: parseFloat(state.wbBalance),
      totalBtc: parseFloat(state.totalBtc),
      initialBtc: parseFloat(state.initialBtc),
      ratio: parseFloat(state.ratio),
      spread: parseFloat(state.spread),
      action: state.action,
      consecutiveErrors: parseFloat(state.consecutiveErrors),
    };
  } catch (error: any) {
    console.error('Error getting bot state:', error.message || error);
    // If Drizzle query fails, return null to allow API to return default state
    // This prevents the API from crashing when the table is empty or there's a query issue
    return null;
  }
}

