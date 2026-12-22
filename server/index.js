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

const app = express();
const server = http.createServer(app);
const origins = process.env.CLIENT_URL?.split(',').map(x => x.trim());
app.use(cors({ origin: origins?.length ? origins : true, credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use('/api', rateLimit({ windowMs: 900000, limit: 300, standardHeaders: 'draft-7', legacyHeaders: false }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok', app: 'CampusKart', database: mongoose.connection.readyState === 1 ? 'connected' : 'connecting' }));
app.use('/api/auth', authRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/messages', messageRoutes);

const io = new Server(server, { cors: { origin: origins?.length ? origins : '*' } });
io.use((socket, next) => {
  try { socket.user = jwt.verify(socket.handshake.auth?.token, process.env.JWT_SECRET); next(); }
  catch { next(new Error('Unauthorized')); }
});
io.on('connection', socket => {
  socket.on('join-listing', id => socket.join(`listing:${id}`));
  socket.on('send-message', async ({ listingId, body }) => {
    try {
      const text = String(body || '').trim();
      if (!text || text.length > 1200) return;
      const listing = await Listing.findById(listingId);
      if (!listing) return;
      let recipient = listing.seller;
      if (String(listing.seller) === socket.user.id) {
        const prior = await Message.findOne({ listing: listingId, sender: { $ne: socket.user.id } }).sort({ createdAt: -1 });
        if (!prior) return;
        recipient = prior.sender;
      }
      const message = await Message.create({ listing: listingId, sender: socket.user.id, recipient, body: text });
      io.to(`listing:${listingId}`).emit('new-message', await message.populate('sender', 'name'));
    } catch { socket.emit('message-error', 'Message could not be sent.'); }
  });
});
const root = path.dirname(fileURLToPath(import.meta.url));
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.resolve(root, '../client/dist')));
  app.get('*', (_req, res) => res.sendFile(path.resolve(root, '../client/dist/index.html')));
}
app.use((err, _req, res, _next) => { console.error(err); res.status(500).json({ message: 'Something went wrong.' }); });
const port = process.env.PORT || 5000;
if (!process.env.JWT_SECRET || !process.env.MONGODB_URI) throw new Error('JWT_SECRET and MONGODB_URI are required.');
mongoose.connect(process.env.MONGODB_URI).then(() => server.listen(port, () => console.log(`CampusKart running on ${port}`))).catch(err => { console.error(err.message); process.exit(1); });
