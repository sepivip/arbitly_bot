/**
 * API endpoint to get current bot state
 */

import type { Config } from '@netlify/functions';
import { getBotState, getRecentTrades, getRecentActivities } from '../../src/db/service';

export default async (req: Request) => {
  try {
    const state = await getBotState();
    const trades = await getRecentTrades(50);
    const activities = await getRecentActivities(100);

    if (!state) {
      return new Response(JSON.stringify({
        status: 'stopped',
        iteration: 0,
        holding: 'CBBTC',
        cbBalance: 0,
        wbBalance: 0,
        totalBtc: 0,
        initialBtc: 0,
        ratio: 1.0,
        spread: 0,
        action: 'HOLD',
        consecutiveErrors: 0,
        lastUpdate: new Date().toISOString(),
        recentTrades: [],
        recentActivity: [],
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({
      ...state,
      startTime: state.startTime.toISOString(),
      lastUpdate: new Date().toISOString(),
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

