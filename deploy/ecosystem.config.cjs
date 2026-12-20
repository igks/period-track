module.exports = {
  apps: [
    {
      name: 'period-track-api',
      script: 'dist/main.js',
      cwd: '/var/www/period-track/api',
      node_args: '--env-file=.env',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        PORT: 3003,
      },
      autorestart: true,
      watch: false,
      max_restarts: 10,
      min_uptime: '10s',
      out_file: '/var/www/period-track/logs/out.log',
      error_file: '/var/www/period-track/logs/err.log',
      merge_logs: true,
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    },
  ],
};
