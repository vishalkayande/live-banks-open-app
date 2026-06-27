const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Mock bank data for the open banking dashboard
const mockBanks = [
  { id: '1', name: 'Apex Global Bank', status: 'operational', uptime: '99.98%', latency: '45ms', apiVersion: 'v2.1', region: 'Global' },
  { id: '2', name: 'Horizon Trust Co.', status: 'operational', uptime: '99.95%', latency: '68ms', apiVersion: 'v1.4', region: 'North America' },
  { id: '3', name: 'Zenith Digital Bank', status: 'operational', uptime: '100.00%', latency: '32ms', apiVersion: 'v3.0', region: 'Asia-Pacific' },
  { id: '4', name: 'Vanguard Euro Finance', status: 'degraded', uptime: '98.84%', latency: '320ms', apiVersion: 'v2.0', region: 'Europe' },
  { id: '5', name: 'Equinox Southern Bank', status: 'operational', uptime: '99.90%', latency: '82ms', apiVersion: 'v1.0', region: 'South America' }
];

// Health Check API
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'production'
  });
});

// REST API for mock bank services
app.get('/api/banks', (req, res) => {
  res.json({
    success: true,
    data: mockBanks,
    systemUptime: '99.97%',
    averageLatency: '109ms',
    activeConnections: 1240
  });
});

// Serve frontend static assets in production
const frontendBuildPath = path.join(__dirname, 'frontend', 'dist');
app.use(express.static(frontendBuildPath));

// For SPA routing, serve index.html for unknown routes
app.get('*', (req, res) => {
  res.sendFile(path.join(frontendBuildPath, 'index.html'), (err) => {
    if (err) {
      // If frontend build doesn't exist yet, return a simple JSON response
      res.status(404).json({
        message: 'React build files not found. Frontend may still be compiling.'
      });
    }
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Health check available at http://localhost:${PORT}/health`);
  console.log(`API endpoints available at http://localhost:${PORT}/api/banks`);
});
