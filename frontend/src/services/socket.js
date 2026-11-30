import { io } from 'socket.io-client';

const rawSocketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
const socketUrl = rawSocketUrl.replace(/\/+$/, '');

// Create a Socket.IO client connection to our backend
// autoConnect: false means we control when to connect manually
const socket = io(socketUrl, {
  autoConnect: false,
  withCredentials: true,
});

export default socket;

