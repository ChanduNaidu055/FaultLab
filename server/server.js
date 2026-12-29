import 'dotenv/config';
import http from 'http';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { Server } from 'socket.io';
import { connectDB } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import sandboxRoutes from './routes/sandboxRoutes.js';
import hookRoutes from './routes/hookRoutes.js';
import replayRoutes from './routes/replayRoutes.js';

const app = express();
const server = http.createServer(app);

const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173';

const io = new Server(server, {
  cors: {
    origin: allowedOrigin,
    methods: ['GET', 'POST', 'PATCH', 'DELETE']
  }
});

app.set('io', io);

io.on('connection', (socket) => {
  socket.on('join-sandbox', (slug) => {
    socket.join(`sandbox:${slug}`);
  });
  socket.on('leave-sandbox', (slug) => {
    socket.leave(`sandbox:${slug}`);
  });
});

app.use(helmet());
app.use(cors({ origin: allowedOrigin }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(express.text({ type: 'text/*' }));

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'FaultLab' }));
app.use('/api/auth', authRoutes);
app.use('/api/sandboxes', sandboxRoutes);
app.use('/api/replay', replayRoutes);
app.use('/hook', hookRoutes);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  server.listen(PORT, () => console.log(`FaultLab API running on http://localhost:${PORT}`));
});
