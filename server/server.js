const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { createRoom, joinRoom, makeMove, removePlayer, getRoom } = require('./gameManager');

const app = express();
app.use(cors());
const os = require('os');

function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

app.get('/ip', (req, res) => {
  res.json({ ip: getLocalIP() });
});

const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

io.on('connection', (socket) => {
  console.log('Connecté:', socket.id);

  socket.on('create_room', (callback) => {
    const room = createRoom(socket.id);
    socket.join(room.code);
    callback({ code: room.code });
  });

  socket.on('join_room', ({ code }, callback) => {
    const result = joinRoom(code, socket.id);
    if (!result.success) return callback({ error: result.error });
    socket.join(code);
    io.to(code).emit('game_start', {
      white: result.room.players[0],
      black: result.room.players[1],
      board: result.room.board,
    });
    callback({ success: true });
  });

  socket.on('request_game_state', ({ code }, callback) => {
    const room = getRoom(code);
    if (room && room.status === 'playing') {
      callback({ board: room.board });
    } else {
      callback(null);
    }
  });

  socket.on('make_move', ({ code, from, to, promotion }) => {
    const result = makeMove(code, socket.id, from, to, promotion);
    if (result.error) return socket.emit('move_error', result.error);
    io.to(code).emit('move_made', {
      board: result.board,
      from, to,
      turn: result.turn,
      status: result.status,
    });
  });

  socket.on('offer_draw', ({ code }) => {
    socket.to(code).emit('draw_offered');
  });

  socket.on('accept_draw', ({ code }) => {
    io.to(code).emit('game_over', { reason: 'draw' });
  });

  socket.on('resign', ({ code, color }) => {
    const winner = color === 'white' ? 'black' : 'white';
    io.to(code).emit('game_over', { reason: 'resign', winner });
  });

  socket.on('timeout', ({ code, color }) => {
    const winner = color === 'white' ? 'black' : 'white';
    io.to(code).emit('game_over', { reason: 'timeout', winner });
  });

  socket.on('disconnect', () => {
    const code = removePlayer(socket.id);
    if (code) io.to(code).emit('opponent_disconnected');
    console.log('Déconnecté:', socket.id);
  });
});

httpServer.listen(3000, () => {
  const ip = getLocalIP();
  console.log('================================');
  console.log(`Serveur lancé sur le port 3000`);
  console.log(`IP à entrer dans l'app : ${ip}`);
  console.log('================================');
});