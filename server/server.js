require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const routes = require('./routes');

const app = express();
const PORT = process.env.PORT || 3005;

// Enable CORS for mobile clients
app.use(cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Setup API routes
app.use('/api', routes);

// Base Status Check
app.get('/status', (req, res) => {
  res.json({
    status: 'online',
    project: 'FeedFlow Personalization Backend',
    time: new Date()
  });
});

// Start listening
app.listen(PORT, '0.0.0.0', () => {
  console.log(`===============================================`);
  console.log(`  FEEDFLOW PERSONALIZATION ENGINE SERVER RUNNING`);
  console.log(`  Port: ${PORT}`);
  console.log(`  Status check: http://localhost:${PORT}/status`);
  console.log(`===============================================`);
});
