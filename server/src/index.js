const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const seed = require('./db/seed');

const authRoutes = require('./routes/auth');
const venueRoutes = require('./routes/venues');
const timeslotRoutes = require('./routes/timeslots');
const bookingRoutes = require('./routes/bookings');
const matchPostRoutes = require('./routes/matchPosts');
const complaintRoutes = require('./routes/complaints');
const configRoutes = require('./routes/config');
const reportRoutes = require('./routes/reports');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/venues', venueRoutes);
app.use('/api/timeslots', timeslotRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/posts', matchPostRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/config', configRoutes);
app.use('/api/reports', reportRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'MatchDay Backend Server (SQL Server Connected)', time: new Date().toISOString() });
});

// Socket.io connection
io.on('connection', (socket) => {
  console.log('Client connected to MatchDay Socket.IO:', socket.id);

  socket.on('join_room', (room) => {
    socket.join(room);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

app.use((req, res, next) => {
  req.io = io;
  next();
});

const PORT = process.env.PORT || 5000;

// Seed initial data if needed & start server
seed().then(() => {
  server.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(`🚀 MatchDay Express Server (SQL Server) running on port ${PORT}`);
    console.log(`=======================================================`);
  });
}).catch(err => {
  console.error('Failed to initialize database:', err);
});
