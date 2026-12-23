'use client';

import { io, Socket } from 'socket.io-client';
import { appConfig } from '@/config/appConfig';

const backendUrl = appConfig.BACKEND_URL;

let socketInstance: Socket | null = null;

export const getSocket = (): Socket | null => {
  if (typeof window === 'undefined') return null;
  if (!socketInstance) {
    socketInstance = io(backendUrl, {
      withCredentials: true,
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 200,
    });
  }
  return socketInstance;
};

// Proxy-style default export for backwards compatibility with existing callers
const socket =
  typeof window !== 'undefined'
    ? getSocket()!
    : ({
        on: () => {},
        off: () => {},
        emit: () => {},
        listeners: () => [],
      } as unknown as Socket);

export default socket;
