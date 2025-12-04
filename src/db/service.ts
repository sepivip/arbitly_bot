/**
 * Database service layer for storing and retrieving bot data
 */

// Using raw SQL queries instead of Drizzle ORM for better compatibility with Neon Netlify Functions

export interface TradeData {
  pair: string; // 'BTC' or 'TSLA'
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
  pair: string; // 'BTC' or 'TSLA'
  status: 'running' | 'stopped' | 'error';
  startTime: Date;
  iteration: number;
  holding: string; // 'CBBTC', 'WBTC', 'TSLAx', 'TSLAr'
  token1Balance: number; // cbBTC or TSLAx
  token2Balance: number; // WBTC or TSLAr
  totalBalance: number;
  initialBalance: number;
  ratio: number;
  spread: number;
  action: string;
  consecutiveErrors: number;
}

/**
 * Store a trade in the database
 */
export async function storeTrade(trade: TradeData): Promise<void> {
  try {
    const { sql } = await import('./client');
    await sql`
      INSERT INTO trades (pair, type, "from", "to", amount, gain, signature)
      VALUES (${trade.pair}, ${trade.type}, ${trade.from}, ${trade.to}, ${trade.amount.toString()}, ${trade.gain.toString()}, ${trade.signature || null})
    `;
  } catch (error: any) {
    console.error('Error storing trade:', error);
    throw error;
  }
}

/**
 * Get recent trades (last N)
 * Uses raw SQL for reliability
 */
export async function getRecentTrades(limit: number = 50, pair?: string) {
  try {
    const { sql } = await import('./client');
    // Use template tag function (not function call) as shown in Neon Netlify Functions guide
    let rows: any[];
    if (pair) {
      rows = await sql`SELECT * FROM trades WHERE pair = ${pair} ORDER BY timestamp DESC LIMIT ${limit}` as any;
    } else {
      rows = await sql`SELECT * FROM trades ORDER BY timestamp DESC LIMIT ${limit}` as any;
    }
    
    return rows.map((trade: any) => ({
      pair: trade.pair || 'BTC',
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
  try {
    const { sql } = await import('./client');
    await sql`
      INSERT INTO activities (message, type)
      VALUES (${activity.message}, ${activity.type})
    `;
  } catch (error: any) {
    console.error('Error storing activity:', error);
    throw error;
  }
}

/**
 * Get recent activities (last N)
 * Uses raw SQL for reliability
 */
export async function getRecentActivities(limit: number = 100) {
  try {
    const { sql } = await import('./client');
    // Use template tag function (not function call) as shown in Neon Netlify Functions guide
    const rows = await sql`SELECT * FROM activities ORDER BY timestamp DESC LIMIT ${limit}` as any;
    
    return (rows as any[]).map((activity: any) => ({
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
    const { sql } = await import('./client');
    // Check if state exists for this pair
    const existing = await sql`SELECT * FROM bot_state WHERE pair = ${state.pair} LIMIT 1` as any;
    
    if ((existing as any[]).length > 0) {
      // Update existing state
      await sql`
        UPDATE bot_state SET
          status = ${state.status},
          start_time = ${state.startTime.toISOString()},
          iteration = ${state.iteration.toString()},
          holding = ${state.holding},
          token1_balance = ${state.token1Balance.toString()},
          token2_balance = ${state.token2Balance.toString()},
          total_balance = ${state.totalBalance.toString()},
          initial_balance = ${state.initialBalance.toString()},
          ratio = ${state.ratio.toString()},
          spread = ${state.spread.toString()},
          action = ${state.action},
          consecutive_errors = ${state.consecutiveErrors.toString()},
          last_update = NOW(),
          updated_at = NOW()
        WHERE pair = ${state.pair}
      `;
    } else {
      // Create new state
      await sql`
        INSERT INTO bot_state (pair, status, start_time, iteration, holding, token1_balance, token2_balance, total_balance, initial_balance, ratio, spread, action, consecutive_errors, last_update, updated_at)
        VALUES (${state.pair}, ${state.status}, ${state.startTime.toISOString()}, ${state.iteration.toString()}, ${state.holding}, ${state.token1Balance.toString()}, ${state.token2Balance.toString()}, ${state.totalBalance.toString()}, ${state.initialBalance.toString()}, ${state.ratio.toString()}, ${state.spread.toString()}, ${state.action}, ${state.consecutiveErrors.toString()}, NOW(), NOW())
      `;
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
export async function getBotState(pair?: string): Promise<BotStateData | null> {
  try {
    const { sql } = await import('./client');
    let rows: any[];
    if (pair) {
      rows = await sql`SELECT * FROM bot_state WHERE pair = ${pair} LIMIT 1` as any;
    } else {
      rows = await sql`SELECT * FROM bot_state ORDER BY last_update DESC LIMIT 1` as any;
    }
    
    if (!rows || rows.length === 0) {
      return null;
    }

    const state = rows[0] as any;
    return {
      pair: state.pair || 'BTC',
      status: state.status as 'running' | 'stopped' | 'error',
      startTime: new Date(state.start_time),
      iteration: parseFloat(state.iteration),
      holding: state.holding,
      token1Balance: parseFloat(state.token1_balance || state.cb_balance || 0),
      token2Balance: parseFloat(state.token2_balance || state.wb_balance || 0),
      totalBalance: parseFloat(state.total_balance || state.total_btc || 0),
      initialBalance: parseFloat(state.initial_balance || state.initial_btc || 0),
      ratio: parseFloat(state.ratio),
      spread: parseFloat(state.spread),
      action: state.action,
      consecutiveErrors: parseFloat(state.consecutive_errors),
    };
  } catch (error: any) {
    console.error('Error getting bot state:', error.message || error);
    return null;
  }
}

export async function getAllBotStates(): Promise<BotStateData[]> {
  try {
    const { sql } = await import('./client');
    const rows = await sql`SELECT * FROM bot_state ORDER BY pair, last_update DESC` as any;
    
    return (rows as any[]).map((state: any) => ({
      pair: state.pair || 'BTC',
      status: state.status as 'running' | 'stopped' | 'error',
      startTime: new Date(state.start_time),
      iteration: parseFloat(state.iteration),
      holding: state.holding,
      token1Balance: parseFloat(state.token1_balance || state.cb_balance || 0),
      token2Balance: parseFloat(state.token2_balance || state.wb_balance || 0),
      totalBalance: parseFloat(state.total_balance || state.total_btc || 0),
      initialBalance: parseFloat(state.initial_balance || state.initial_btc || 0),
      ratio: parseFloat(state.ratio),
      spread: parseFloat(state.spread),
      action: state.action,
      consecutiveErrors: parseFloat(state.consecutive_errors),
    }));
  } catch (error: any) {
    console.error('Error getting all bot states:', error.message || error);
    return [];
  }
}

