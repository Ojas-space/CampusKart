import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import Message from './models/Message.js';
import Listing from './models/Listing.js';
import authRoutes from './routes/auth.js';
import listingRoutes from './routes/listings.js';
import wishlistRoutes from './routes/wishlist.js';
import messageRoutes from './routes/messages.js';
import uploadRoutes from './routes/uploads.js';
import reviewRoutes from './routes/reviews.js';

const app = express();
const server = http.createServer(app);
const origins = process.env.CLIENT_URL?.split(',').map(x => x.trim()).filter(Boolean);
app.use(cors({ origin: origins?.length ? origins : true, credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use('/api', rateLimit({ windowMs: 900000, limit: 300, standardHeaders: 'draft-7', legacyHeaders: false }));
app.get('/api/health', (_req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({ status: connected ? 'ok' : 'unavailable', app: 'CampusKart', database: connected ? 'connected' : 'disconnected' });
});
app.use('/api/auth', authRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/reviews', reviewRoutes);

const io = new Server(server, { cors: { origin: origins?.length ? origins : '*' } });
app.set('io', io);
io.use((socket, next) => {
  try {
    socket.user = jwt.verify(socket.handshake.auth?.token, process.env.JWT_SECRET);
    next();
  } catch {
    next(new Error('Unauthorized'));
  }
});
io.on('connection', socket => {
  socket.on('join-conversation', async ({ listingId, buyerId } = {}) => {
    try {
      if (!mongoose.isValidObjectId(listingId) || !mongoose.isValidObjectId(buyerId)) return;
      const listing = await Listing.findById(listingId).select('seller');
      if (!listing || String(listing.seller) === String(buyerId)) return;
      const isSeller = String(listing.seller) === String(socket.user.id);
      const isBuyer = String(buyerId) === String(socket.user.id);
      if (!isSeller && !isBuyer) return;
      const exists = await Message.exists({
        listing: listingId,
        sender: buyerId,
        recipient: listing.seller
      });
      if (!exists) return;
      socket.join(`conversation:${listingId}:${buyerId}`);
    } catch {
      socket.emit('message-error', 'Conversation could not be opened.');
    }
  });

  socket.on('send-message', async ({ listingId, buyerId, body } = {}) => {
    try {
      if (!mongoose.isValidObjectId(listingId) || !mongoose.isValidObjectId(buyerId)) return;
      const text = String(body || '').trim();
      if (!text || text.length > 1200) return;
      const listing = await Listing.findById(listingId).select('seller');
      if (!listing || String(listing.seller) === String(buyerId)) return;
      const isSeller = String(listing.seller) === String(socket.user.id);
      const isBuyer = String(buyerId) === String(socket.user.id);
      if (!isSeller && !isBuyer) return;
      const room = `conversation:${listingId}:${buyerId}`;
      if (!socket.rooms.has(room)) return;
      const prior = await Message.exists({ listing: listingId, sender: buyerId, recipient: listing.seller });
      if (!prior) return;
      const recipient = isSeller ? buyerId : listing.seller;
      const message = await Message.create({ listing: listingId, sender: socket.user.id, recipient, body: text });
      io.to(room).emit('new-message', await message.populate('sender', 'name'));
    } catch {
      socket.emit('message-error', 'Message could not be sent.');
    }
  });
});

const root = path.dirname(fileURLToPath(import.meta.url));
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.resolve(root, '../client/dist')));
  app.get('*', (_req, res) => res.sendFile(path.resolve(root, '../client/dist/index.html')));
}
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: 'Something went wrong.' });
});
const port = process.env.PORT || 5000;
if (!process.env.JWT_SECRET || !process.env.MONGODB_URI) throw new Error('JWT_SECRET and MONGODB_URI are required.');
mongoose.connect(process.env.MONGODB_URI)
  .then(() => server.listen(port, '0.0.0.0', () => console.log(`CampusKart running on ${port}`)))
  .catch(err => {
    console.error(err.message);
    process.exit(1);
  });
