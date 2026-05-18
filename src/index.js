import express from 'express';
import { generateImage } from './generators/image.js';
import { generateVideo } from './generators/video.js';
import { getResources } from './resources.js';
import { logger } from './logger.js';

const PORT = process.env.PORT || 5071;
const app = express();
app.use(express.json());

let status = 'running';
const recentErrors = [];
const startTime = Date.now();
let lastCycle = null;

app.post('/generate', async (req, res) => {
  if (status === 'paused') return res.status(503).json({ error: 'Service paused' });

  const { type, text, template, format, assets, duration } = req.body;

  try {
    let outputPath;
    if (type === 'image') {
      outputPath = await generateImage({ text, template, format, assets });
    } else if (type === 'video') {
      outputPath = await generateVideo({ text, template, format, assets, duration });
    } else {
      return res.status(400).json({ error: `Unsupported type: ${type}` });
    }

    lastCycle = new Date().toISOString();
    logger.info(`Generated ${type}: ${outputPath}`);
    res.json({ success: true, path: outputPath });
  } catch (err) {
    recentErrors.push({ time: new Date().toISOString(), message: err.message });
    if (recentErrors.length > 20) recentErrors.shift();
    logger.error(`Generation failed: ${err.message}`);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/health', (req, res) => {
  res.json({
    status,
    critical: false,
    mode: status,
    last_cycle: lastCycle,
    recent_errors: recentErrors.slice(-5),
    uptime_hours: +((Date.now() - startTime) / 3600000).toFixed(1)
  });
});

app.post('/api/control', (req, res) => {
  const { action } = req.body;
  if (action === 'pause') status = 'paused';
  else if (action === 'resume') status = 'running';
  else if (action === 'stop') { status = 'stopped'; process.exit(0); }
  else return res.status(400).json({ error: 'Invalid action' });
  res.json({ status });
});

app.get('/api/resources', async (req, res) => {
  res.json(await getResources());
});

app.listen(PORT, () => logger.info(`Content Factory running on port ${PORT}`));
