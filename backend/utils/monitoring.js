// utils/monitoring.js
const os = require('os');

const getSystemMetrics = () => ({
  cpu: os.loadavg(),
  memory: {
    total: os.totalmem(),
    free: os.freemem(),
    used: os.totalmem() - os.freemem()
  },
  uptime: os.uptime(),
  platform: os.platform(),
  nodeVersion: process.version
});

// Optional: Send to monitoring service
const sendMetrics = async () => {
  // If using a monitoring service like DataDog, NewRelic, etc.
};

module.exports = { getSystemMetrics, sendMetrics };