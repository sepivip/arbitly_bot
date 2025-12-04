/**
 * Main entry point that starts both the bot and UI server
 * Run with: npm run bot:ui
 */

import { startUIServer } from "./ui/server";

// Start UI server first
startUIServer();

// Then start the bot (import will execute main())
import "./main-mean-reversion";


