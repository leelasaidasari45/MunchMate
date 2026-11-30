import { io } from 'socket.io-client';

// Create a Socket.IO client connection to our backend
// autoConnect: false means we control when to connect manually
const socket = io(import.meta.env.VITE_SOCKET_URL, {
  autoConnect: false,
  withCredentials: true,
});

export default socket;

