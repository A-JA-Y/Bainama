// pm2 process file:  pm2 start deploy/ecosystem.config.cjs && pm2 save && pm2 startup
// Settings come from /var/www/bainama/.env.production (Next.js loads it on start), not from this file.
module.exports = {
  apps: [
    {
      name: "bainama",
      cwd: "/var/www/bainama",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3000 -H 127.0.0.1",
      env: { NODE_ENV: "production" },
      max_memory_restart: "700M",
      // One instance only: sign-in throttling and the JSON files for projects and enquiries are per process.
      instances: 1,
      exec_mode: "fork",
    },
  ],
};
