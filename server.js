const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Store connected SSE clients
let clients = [];

// SSE endpoint - clients connect here to receive messages
app.get('/events', (req, res) => {
  // Set headers for SSE
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');

  // Send initial connection message
  res.write('data: {"type":"connected","message":"Connected to chat server"}\n\n');

  // Add this client to our list
  const clientId = Date.now();
  const newClient = {
    id: clientId,
    res
  };
  clients.push(newClient);

  console.log(`Client ${clientId} connected. Total clients: ${clients.length}`);

  // Remove client on disconnect
  req.on('close', () => {
    console.log(`Client ${clientId} disconnected`);
    clients = clients.filter(client => client.id !== clientId);
  });
});

// POST endpoint - clients send messages here
app.post('/message', (req, res) => {
  const { message, author } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  const chatMessage = {
    type: 'message',
    author: author || 'Anonymous',
    message: message,
    timestamp: new Date().toISOString()
  };

  console.log(`Broadcasting message from ${chatMessage.author}: ${message}`);

  // Broadcast to all connected clients
  clients.forEach(client => {
    client.res.write(`data: ${JSON.stringify(chatMessage)}\n\n`);
  });

  res.json({ success: true, message: 'Message broadcast' });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    clients: clients.length,
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`SSE Chat server running on http://localhost:${PORT}`);
  console.log(`Open http://localhost:${PORT} in multiple browser tabs to test`);
});
