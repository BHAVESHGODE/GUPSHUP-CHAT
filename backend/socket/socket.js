// Import required modules
import { Server } from "socket.io"; // Socket.IO server for real-time communication
import http from "http"; // Node.js HTTP server
import express from "express"; // Express framework
import Message from "../models/message.model.js";

// Create Express app and HTTP server
const app = express();
const server = http.createServer(app);

// Configure dynamic CORS origins
const allowedOrigins = ["http://localhost:3000", "http://localhost:5173", "https://chitchat-messenger.onrender.com"];
if (process.env.FRONTEND_URL) {
  allowedOrigins.push(process.env.FRONTEND_URL);
}

// Initialize Socket.IO server with CORS settings
const io = new Server(server, {
  cors: {
    origin: (origin, callback) => {
      if (!origin || origin.includes("localhost") || origin.includes("onrender.com")) {
        callback(null, true);
      } else {
        callback(null, true);
      }
    },
    methods: ["GET", "POST"], // Allowed HTTP methods
    credentials: true // Allow credentials (cookies)
  },
});

// Map to store userId to an array of socketIds to handle multiple tabs/re-renders
const userSocketMap = {}; // {userId: [socketId1, socketId2]}

// Helper function to get all active socket IDs for a userId
export const getReceiverSocketIds = (receiverId) => {
  return userSocketMap[receiverId] || [];
};

// Kept for backward compatibility if needed elsewhere
export const getReceiverSocketId = (receiverId) => {
  const sockets = userSocketMap[receiverId];
  return sockets && sockets.length > 0 ? sockets[sockets.length - 1] : null;
};

// Handle new socket connections
io.on("connection", (socket) => {
  console.log("a user connected", socket.id);
  // Get userId from the connection query
  const userId = socket.handshake.query.userId;
  
  // Register socket ID in mapping array
  if (userId && userId !== "undefined") {
    if (!userSocketMap[userId]) {
      userSocketMap[userId] = [];
    }
    if (!userSocketMap[userId].includes(socket.id)) {
      userSocketMap[userId].push(socket.id);
    }
  }

  // Notify all clients of the current online users
  io.emit("getOnlineUsers", Object.keys(userSocketMap));

  // Typing event
  socket.on("typing", ({ senderId, receiverId }) => {
    const receiverSocketIds = getReceiverSocketIds(receiverId);
    receiverSocketIds.forEach((socketId) => {
      io.to(socketId).emit("typing", { senderId });
    });
  });

  // Stop typing event
  socket.on("stopTyping", ({ senderId, receiverId }) => {
    const receiverSocketIds = getReceiverSocketIds(receiverId);
    receiverSocketIds.forEach((socketId) => {
      io.to(socketId).emit("stopTyping", { senderId });
    });
  });

  // WebRTC Call Signaling Events
  socket.on("callUser", ({ userToCall, signalData, from }) => {
    const receiverSocketIds = getReceiverSocketIds(userToCall);
    console.log(`[Socket] callUser from ${from.username} (socket: ${socket.id}) to target: ${userToCall} (${receiverSocketIds.length} sockets found)`);
    receiverSocketIds.forEach((socketId) => {
      io.to(socketId).emit("callUser", { signal: signalData, from });
    });
  });

  socket.on("answerCall", ({ to, signal }) => {
    const callerSocketIds = getReceiverSocketIds(to);
    console.log(`[Socket] answerCall from socket: ${socket.id} to caller: ${to} (${callerSocketIds.length} sockets found)`);
    callerSocketIds.forEach((socketId) => {
      io.to(socketId).emit("callAccepted", { signal });
    });
  });

  socket.on("iceCandidate", ({ to, candidate }) => {
    const peerSocketIds = getReceiverSocketIds(to);
    peerSocketIds.forEach((socketId) => {
      io.to(socketId).emit("iceCandidate", { candidate });
    });
  });

  socket.on("endCall", ({ to }) => {
    const peerSocketIds = getReceiverSocketIds(to);
    console.log(`[Socket] endCall from socket: ${socket.id} to peer: ${to} (${peerSocketIds.length} sockets found)`);
    peerSocketIds.forEach((socketId) => {
      io.to(socketId).emit("callEnded");
    });
  });

  socket.on("declineCall", ({ to }) => {
    const peerSocketIds = getReceiverSocketIds(to);
    console.log(`[Socket] declineCall from socket: ${socket.id} to peer: ${to} (${peerSocketIds.length} sockets found)`);
    peerSocketIds.forEach((socketId) => {
      io.to(socketId).emit("callDeclined");
    });
  });

  // Mark as read socket synchronization
  socket.on("markAsRead", async ({ senderId, receiverId }) => {
    try {
      await Message.updateMany(
        { senderId, receiverId, isRead: false },
        { $set: { isRead: true } }
      );
      // Synchronize with active tabs of sender
      const senderSocketIds = getReceiverSocketIds(senderId);
      senderSocketIds.forEach((socketId) => {
        io.to(socketId).emit("messagesRead", { readerId: receiverId });
      });
    } catch (error) {
      console.log("Error in markAsRead socket event", error.message);
    }
  });

  // Handle socket disconnections
  socket.on("disconnect", () => {
    console.log("user disconnected", socket.id);
    // Remove socket ID from mapping array
    if (userId && userId !== "undefined" && userSocketMap[userId]) {
      userSocketMap[userId] = userSocketMap[userId].filter((id) => id !== socket.id);
      if (userSocketMap[userId].length === 0) {
        delete userSocketMap[userId];
      }
    }
    // Update online users list
    io.emit("getOnlineUsers", Object.keys(userSocketMap));
  });
});

export { app, io, server };
