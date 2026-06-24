const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const fs = require('fs');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

const PORT = process.env.PORT || 3000;
const LEADERBOARD_FILE = path.join(__dirname, 'leaderboard.json');

// Serve static files from workspace
app.use(express.static(__dirname));

// Load or initialize leaderboard database
let leaderboard = [];
const defaultLeaderboard = [
  { name: 'CosmicKing', avatar: 'crown', wins: 28, played: 42, winRate: 66.7 },
  { name: 'AlphaBeta', avatar: 'robot', wins: 21, played: 35, winRate: 60.0 },
  { name: 'TicTacPro', avatar: 'astronaut', wins: 18, played: 30, winRate: 60.0 },
  { name: 'ShadowMove', avatar: 'ghost', wins: 15, played: 28, winRate: 53.6 }
];

function loadLeaderboard() {
  try {
    if (fs.existsSync(LEADERBOARD_FILE)) {
      const data = fs.readFileSync(LEADERBOARD_FILE, 'utf8');
      leaderboard = JSON.parse(data);
    } else {
      leaderboard = [...defaultLeaderboard];
      saveLeaderboard();
    }
  } catch (e) {
    console.error('Failed to load leaderboard:', e);
    leaderboard = [...defaultLeaderboard];
  }
}

function saveLeaderboard() {
  try {
    fs.writeFileSync(LEADERBOARD_FILE, JSON.stringify(leaderboard, null, 2), 'utf8');
  } catch (e) {
    console.error('Failed to save leaderboard:', e);
  }
}

loadLeaderboard();

// Matchmaking queues for different game variations
const queues = {
  classic: [], // 3x3
  coins: [],   // 4x4
  quantum: []  // 5x5
};

// Track active matches: roomId -> { player1, player2 }
const activeMatches = {};

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);
  let registeredProfile = null;
  let currentRoomId = null;

  // 1. Leaderboard & Profile Registration
  socket.on('register_profile', (profile) => {
    if (!profile || !profile.name) return;
    registeredProfile = profile;
    
    // Calculate win rate
    const wins = parseInt(profile.wins) || 0;
    const played = parseInt(profile.played) || 0;
    const winRate = played > 0 ? parseFloat(((wins / played) * 100).toFixed(1)) : 0;
    
    const entry = {
      name: profile.name,
      avatar: profile.avatar || 'ninja',
      wins: wins,
      played: played,
      winRate: winRate
    };

    // Update existing entry or push new one
    const idx = leaderboard.findIndex(p => p.name === entry.name);
    if (idx !== -1) {
      // Merge stats (take maximums or updates)
      leaderboard[idx].wins = Math.max(leaderboard[idx].wins, entry.wins);
      leaderboard[idx].played = Math.max(leaderboard[idx].played, entry.played);
      leaderboard[idx].winRate = leaderboard[idx].played > 0 
        ? parseFloat(((leaderboard[idx].wins / leaderboard[idx].played) * 100).toFixed(1)) 
        : 0;
      leaderboard[idx].avatar = entry.avatar;
    } else {
      leaderboard.push(entry);
    }

    // Sort leaderboard by wins descending
    leaderboard.sort((a, b) => b.wins - a.wins);
    // Keep top 10
    if (leaderboard.length > 10) {
      leaderboard = leaderboard.slice(0, 10);
    }

    saveLeaderboard();
    io.emit('leaderboard_update', leaderboard);
  });

  socket.on('get_leaderboard', () => {
    socket.emit('leaderboard_update', leaderboard);
  });

  // 2. Matchmaking
  socket.on('join_matchmaking', ({ profile, gameVariation }) => {
    if (!gameVariation || !queues[gameVariation]) return;
    
    // Remove player from all other queues just in case
    removeFromQueues(socket.id);

    const playerObj = {
      socketId: socket.id,
      name: profile?.name || 'Anonymous',
      avatar: profile?.avatar || 'ninja'
    };

    queues[gameVariation].push(playerObj);
    console.log(`Player queued for [${gameVariation}]: ${playerObj.name} (Socket: ${socket.id})`);

    // Check if matchmaking queue has 2 players
    if (queues[gameVariation].length >= 2) {
      const p1 = queues[gameVariation].shift();
      const p2 = queues[gameVariation].shift();

      const roomId = `room_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
      activeMatches[roomId] = { p1, p2 };

      // Randomly assign symbols X / O (P1/P2)
      const isP1X = Math.random() < 0.5;
      const p1Symbol = isP1X ? 'X' : 'O';
      const p2Symbol = isP1X ? 'O' : 'X';

      // Notify player 1
      io.to(p1.socketId).emit('match_found', {
        roomId,
        symbol: p1Symbol,
        opponentName: p2.name,
        opponentAvatar: p2.avatar
      });

      // Notify player 2
      io.to(p2.socketId).emit('match_found', {
        roomId,
        symbol: p2Symbol,
        opponentName: p1.name,
        opponentAvatar: p1.avatar
      });

      console.log(`Match created: ${p1.name} (${p1Symbol}) vs ${p2.name} (${p2Symbol}) in room: ${roomId}`);
    }
  });

  socket.on('leave_matchmaking', () => {
    removeFromQueues(socket.id);
  });

  // 3. Gameplay Coordination
  socket.on('join_room', ({ roomId }) => {
    socket.join(roomId);
    currentRoomId = roomId;
    console.log(`Socket ${socket.id} joined room ${roomId}`);
  });

  socket.on('play_move', ({ roomId, index, symbol }) => {
    if (!roomId) return;
    // Broadcast move to the opponent in the same room
    socket.to(roomId).emit('opponent_move', { index, symbol });
    console.log(`Move played in room ${roomId}: Cell ${index} by ${symbol}`);
  });

  socket.on('send_chat', ({ roomId, message, senderName }) => {
    if (!roomId) return;
    socket.to(roomId).emit('opponent_chat', { message, senderName });
    console.log(`Chat in room ${roomId} from ${senderName}: "${message}"`);
  });

  socket.on('reset_match', ({ roomId }) => {
    if (!roomId) return;
    socket.to(roomId).emit('opponent_reset');
    console.log(`Reset requested in room ${roomId}`);
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
    removeFromQueues(socket.id);

    // Notify opponent in active match
    if (currentRoomId && activeMatches[currentRoomId]) {
      socket.to(currentRoomId).emit('opponent_disconnected');
      delete activeMatches[currentRoomId];
      console.log(`Closed active room: ${currentRoomId} due to disconnect`);
    }
  });
});

function removeFromQueues(socketId) {
  for (let key in queues) {
    const originalLen = queues[key].length;
    queues[key] = queues[key].filter(p => p.socketId !== socketId);
    if (queues[key].length < originalLen) {
      console.log(`Removed socket ${socketId} from [${key}] queue`);
    }
  }
}

server.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`  TIC-TAC-TOE SERVER RUNNING ON PORT ${PORT}`);
  console.log(`  Local access: http://localhost:${PORT}`);
  console.log(`====================================================`);
});
