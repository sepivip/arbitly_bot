// PM2 ecosystem configuration for running the bot in production
module.exports = {
  apps: [
    {
      name: "mean-reversion-bot",
      script: "ts-node",
      args: "./src/main-mean-reversion.ts",
      cwd: __dirname, // Use current directory
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      watch: false,
      max_memory_restart: "500M",
      env: {
        NODE_ENV: "production",
        DRY_RUN: "false", // Set to "true" for dry-run mode
      },
      error_file: "./logs/error.log",
      out_file: "./logs/out.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      merge_logs: true,
      time: true,
    },
  ],
};

