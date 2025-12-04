/**
 * API endpoint to get current bot state
 */

import type { Config } from '@netlify/functions';
import { getAllBotStates, getRecentTrades, getRecentActivities } from '../../src/db/service';
import { PAIRS } from '../../src/bot/pair-config';

export default async (req: Request) => {
  try {
    const allStates = await getAllBotStates();
    const trades = await getRecentTrades(50);
    const activities = await getRecentActivities(100);

    // Create state map by pair
    const statesByPair: Record<string, any> = {};
    
    // Initialize default states for all pairs
    Object.keys(PAIRS).forEach(pairKey => {
      const pairConfig = PAIRS[pairKey];
      statesByPair[pairKey] = {
        pair: pairKey,
        status: 'stopped',
        iteration: 0,
        holding: pairConfig.token1Symbol,
        token1Balance: 0,
        token2Balance: 0,
        totalBalance: 0,
        initialBalance: 0,
        ratio: 1.0,
        spread: 0,
        action: 'HOLD',
        consecutiveErrors: 0,
        startTime: new Date().toISOString(),
        lastUpdate: new Date().toISOString(),
      };
    });
    
    // Update with actual states
    allStates.forEach(state => {
      statesByPair[state.pair] = {
        ...state,
        startTime: state.startTime.toISOString(),
        lastUpdate: new Date().toISOString(),
      };
    });

    return new Response(JSON.stringify({
      pairs: statesByPair,
      recentTrades: trades,
      recentActivity: activities,
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

export const config: Config = {
  path: '/api/state',
};

