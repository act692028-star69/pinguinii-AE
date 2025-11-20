
const express = require('express');
const app = express();
const path = require('path');
const http = require('http');
const server = http.createServer(app);
const WebSocket = require('ws');
const wss = new WebSocket.Server({ server });

app.use(express.static('public'));

let waitingPlayer = null;

wss.on('connection', ws => {
  if (waitingPlayer && waitingPlayer.readyState === WebSocket.OPEN) {
    ws.partner = waitingPlayer;
    waitingPlayer.partner = ws;

    ws.send(JSON.stringify({ type:"start", role:"right" }));
    waitingPlayer.send(JSON.stringify({ type:"start", role:"left" }));

    waitingPlayer = null;
  } else {
    waitingPlayer = ws;
    ws.send(JSON.stringify({ type:"waiting" }));
  }

  ws.on('message', msg => {
    if (ws.partner && ws.partner.readyState === WebSocket.OPEN) {
      ws.partner.send(msg.toString());
    }
  });

  ws.on('close', () => {
    if (ws.partner && ws.partner.readyState === WebSocket.OPEN) {
      ws.partner.send(JSON.stringify({ type:"partner_left" }));
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log("Running on " + PORT));
