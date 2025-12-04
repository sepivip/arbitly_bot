/**
 * State manager for bot UI
 * Tracks bot status, metrics, and recent activity
 */

export interface BotState {
  status: "running" | "stopped" | "error";
  startTime: number;
  iteration: number;
  holding: "CBBTC" | "WBTC";
  cbBalance: number;
  wbBalance: number;
  totalBtc: number;
  initialBtc: number;
  ratio: number;
  spread: number;
  action: string;
  lastUpdate: number;
  consecutiveErrors: number;
  recentTrades: Array<{
    timestamp: string;
    type: string;
    from: string;
    to: string;
    amount: number;
    gain: number;
    signature?: string;
  }>;
  recentActivity: Array<{
    timestamp: string;
    message: string;
    type: "info" | "success" | "warning" | "error";
  }>;
}

class StateManager {
  private state: BotState;
  private listeners: Set<(state: BotState) => void> = new Set();

  constructor() {
    this.state = {
      status: "stopped",
      startTime: Date.now(),
      iteration: 0,
      holding: "CBBTC",
      cbBalance: 0,
      wbBalance: 0,
      totalBtc: 0,
      initialBtc: 0,
      ratio: 1.0,
      spread: 0,
      action: "HOLD",
      lastUpdate: Date.now(),
      consecutiveErrors: 0,
      recentTrades: [],
      recentActivity: [],
    };
  }

  /**
   * Subscribe to state changes
   */
  subscribe(listener: (state: BotState) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /**
   * Notify all listeners of state change
   */
  private notify() {
    this.listeners.forEach((listener) => listener(this.state));
  }

  /**
   * Get current state
   */
  getState(): BotState {
    return { ...this.state };
  }

  /**
   * Update bot status
   */
  setStatus(status: BotState["status"]) {
    this.state.status = status;
    this.state.lastUpdate = Date.now();
    this.notify();
  }

  /**
   * Initialize bot state
   */
  initialize(initialBtc: number, holding: "CBBTC" | "WBTC", cbBalance: number, wbBalance: number) {
    this.state.startTime = Date.now();
    this.state.status = "running";
    this.state.initialBtc = initialBtc;
    this.state.holding = holding;
    this.state.cbBalance = cbBalance;
    this.state.wbBalance = wbBalance;
    this.state.totalBtc = initialBtc;
    this.state.iteration = 0;
    this.state.consecutiveErrors = 0;
    this.addActivity("Bot started", "info");
    this.notify();
  }

  /**
   * Update iteration data
   */
  updateIteration(data: {
    iteration: number;
    holding: "CBBTC" | "WBTC";
    cbBalance: number;
    wbBalance: number;
    totalBtc: number;
    ratio: number;
    spread: number;
    action: string;
    consecutiveErrors?: number;
  }) {
    this.state.iteration = data.iteration;
    this.state.holding = data.holding;
    this.state.cbBalance = data.cbBalance;
    this.state.wbBalance = data.wbBalance;
    this.state.totalBtc = data.totalBtc;
    this.state.ratio = data.ratio;
    this.state.spread = data.spread;
    this.state.action = data.action;
    if (data.consecutiveErrors !== undefined) {
      this.state.consecutiveErrors = data.consecutiveErrors;
    }
    this.state.lastUpdate = Date.now();
    this.notify();
  }

  /**
   * Record a trade
   */
  recordTrade(trade: {
    type: string;
    from: string;
    to: string;
    amount: number;
    gain: number;
    signature?: string;
  }) {
    this.state.recentTrades.unshift({
      timestamp: new Date().toISOString(),
      ...trade,
    });
    // Keep only last 50 trades
    if (this.state.recentTrades.length > 50) {
      this.state.recentTrades = this.state.recentTrades.slice(0, 50);
    }
    this.notify();
  }

  /**
   * Add activity log entry
   */
  addActivity(message: string, type: "info" | "success" | "warning" | "error" = "info") {
    this.state.recentActivity.unshift({
      timestamp: new Date().toISOString(),
      message,
      type,
    });
    // Keep only last 100 activities
    if (this.state.recentActivity.length > 100) {
      this.state.recentActivity = this.state.recentActivity.slice(0, 100);
    }
    this.notify();
  }

  /**
   * Update error count
   */
  setErrorCount(count: number) {
    this.state.consecutiveErrors = count;
    this.state.lastUpdate = Date.now();
    this.notify();
  }
}

// Singleton instance
export const stateManager = new StateManager();


