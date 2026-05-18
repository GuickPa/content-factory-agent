import os from 'os';

const startTime = Date.now();

export async function getResources() {
  const mem = process.memoryUsage();
  return {
    pid: process.pid,
    cpu_pct: os.loadavg()[0],
    ram_mb: +(mem.rss / 1024 / 1024).toFixed(1),
    uptime_hours: +((Date.now() - startTime) / 3600000).toFixed(1),
    threads: 1
  };
}
