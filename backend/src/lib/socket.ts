import { Server, Socket } from "socket.io";
import http from "http";
import express, { Application } from "express";
import { ENV } from "./env.js";
import { socketAuthMiddleware } from "../middlewares/socket.auth.middleware.js";

interface AuthenticatedSocket extends Socket {
  user?: {
    _id: string;
    fullName: string;
    email?: string;
  };
}

const userSocketMap: Record<string, string> = {};

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: ENV.FRONTEND_URL,
    credentials: true,
  },
});

io.use(socketAuthMiddleware);

export function getReceiverSocketId(userId: string): string | undefined {
  return userSocketMap[userId];
}

io.on("connection", (socket: AuthenticatedSocket) => {
  if (!socket.user?._id) {
    console.log(" Socket connection rejected: No user ID");
    return socket.disconnect(true);
  }

  const userId = socket.user._id;
  const userName = socket.user.fullName || socket.user.email || 'Unknown User';

  userSocketMap[userId] = socket.id;
  console.log(`User connected: ${userName} (ID: ${userId}, Socket: ${socket.id})`);
  console.log(`Online users count: ${Object.keys(userSocketMap).length}`);
  io.emit("getOnlineUsers", Object.keys(userSocketMap));

  socket.on("disconnect", (reason) => {
    delete userSocketMap[userId];
    console.log(` User disconnected: ${userName} (ID: ${userId}, Socket: ${socket.id}) - Reason: ${reason}`);
    console.log(` Remaining online users: ${Object.keys(userSocketMap).length}`);
    io.emit("getOnlineUsers", Object.keys(userSocketMap));
  });
});

export { io, app, server };
