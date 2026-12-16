import http from 'http';
import { Server } from 'socket.io';
import { allowedOrigins } from './config/corsOption';

export const onlineUsers = new Map<string, string>(); // userId: socketId
let ioInstance: Server | null = null;

export const startSocket = (server: http.Server) => {
  const io = new Server(server, {
    cors: {
      origin: allowedOrigins,
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });
  io.on('connection', (socket) => {
    socket.on('register', (userId) => {
      onlineUsers.set(userId, socket.id);
    });
    socket.on('disconnect', () => {});
  });

  ioInstance = io;
  return { io, onlineUsers };
};

export const emitToUser = (userId: string, event: string, payload: unknown) => {
  if (!ioInstance) return;
  const socketId = onlineUsers.get(userId);
  if (socketId) {
    ioInstance.to(socketId).emit(event, payload);
  }
};
