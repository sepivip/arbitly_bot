/**
 * Express server for bot UI dashboard
 * Provides real-time updates via Server-Sent Events (SSE)
 */

import express from "express";
import { readFileSync } from "fs";
import { join } from "path";
import { stateManager, BotState } from "./stateManager";

const app = express();
const PORT = process.env.UI_PORT ? parseInt(process.env.UI_PORT) : 3000;

// Serve static files (dashboard HTML)
app.get("/", (req, res) => {
  try {
    // Try multiple possible paths (for both ts-node and compiled JS)
    const possiblePaths = [
      join(__dirname, "dashboard.html"),
      join(process.cwd(), "src", "ui", "dashboard.html"),
      join(__dirname, "..", "ui", "dashboard.html"),
    ];
    
    let htmlPath: string | null = null;
    for (const path of possiblePaths) {
      try {
        readFileSync(path, "utf-8");
        htmlPath = path;
        break;
      } catch {
        // Try next path
      }
    }
    
    if (!htmlPath) {
      throw new Error("Could not find dashboard.html in any expected location");
    }
    
    const html = readFileSync(htmlPath, "utf-8");
    res.send(html);
  } catch (error: any) {
    res.status(500).send(`Error loading dashboard: ${error.message}`);
  }
});

// API endpoint to get current state
app.get("/api/state", (req, res) => {
  res.json(stateManager.getState());
});

// SSE endpoint for real-time updates
app.get("/api/stream", (req, res) => {
  // Set headers for SSE
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("Access-Control-Allow-Origin", "*");

  // Send initial state
  res.write(`data: ${JSON.stringify(stateManager.getState())}\n\n`);

  // Subscribe to state changes
  const unsubscribe = stateManager.subscribe((state: BotState) => {
    try {
      res.write(`data: ${JSON.stringify(state)}\n\n`);
    } catch (error) {
      // Client disconnected
      unsubscribe();
      res.end();
    }
  });

  // Handle client disconnect
  req.on("close", () => {
    unsubscribe();
    res.end();
  });
});

/**
 * Start the UI server
 */
export function startUIServer() {
  app.listen(PORT, () => {
    console.log(`\n🌐 Bot Dashboard running at: http://localhost:${PORT}`);
    console.log(`   Open in your browser to view real-time bot status\n`);
  });
}

