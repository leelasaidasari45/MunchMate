// Socket.IO Singleton — shared instance across the entire backend
// 
// Problem: io is created in server.js but controllers (like orderController)
//          need to emit real-time events. We can't import server.js into controllers.
//
// Solution: This module acts as a "shared container".
//   Step 1 — server.js calls setIO(io) after creating the socket server
//   Step 2 — Any controller calls getIO() to get the same io instance
//   This is a simple, beginner-friendly singleton pattern.

let io; // This holds the Socket.IO server instance

// Called once in server.js after creating the io object
const setIO = (ioInstance) => {
  io = ioInstance;
};

// Called in controllers whenever we need to emit a real-time event
const getIO = () => {
  if (!io) {
    console.warn('⚠️ Socket.IO not yet initialized — emit skipped');
    return null;
  }
  return io;
};

module.exports = { setIO, getIO };

