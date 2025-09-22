import { Server } from "socket.io";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";

dotenv.config();

let io;
const onlineUsers = new Map();
const userSocketMap = new Map();
export const roomUsersMap = new Map();

export const initSocket = (server) => {
  io = new Server(server, {
    cors: { origin: "http://localhost:5173", credentials: true },
  });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("Unauthorized"));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.userId;
      return next();
    } catch (err) {
      console.error("socket auth err", err);
      return next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    console.log("Socket connected:", socket.id, "user:", socket.userId);
    onlineUsers.set(socket.id, { userId: socket.userId });
    userSocketMap.set(socket.userId, socket.id);

    socket.on("joinRoom", (roomId) => {
      const roomKey = `room_${roomId}`;
      socket.join(roomKey);

      const uinfo = { userId: socket.userId };
      if (!roomUsersMap.has(roomKey)) roomUsersMap.set(roomKey, new Map());
      roomUsersMap.get(roomKey).set(socket.userId, uinfo);

      io.to(roomKey).emit("roomUsers", Array.from(roomUsersMap.get(roomKey).values()));
      console.log(`User ${socket.userId} joined ${roomKey}`);
    });

    socket.on("leaveRoom", (roomId) => {
      const roomKey = `room_${roomId}`;
      socket.leave(roomKey);
      if (roomUsersMap.has(roomKey)) {
        roomUsersMap.get(roomKey).delete(socket.userId);
        io.to(roomKey).emit("roomUsers", Array.from(roomUsersMap.get(roomKey).values()));
      }
    });

    socket.on("disconnect", () => {
      console.log("Socket disconnected", socket.id);
      const info = onlineUsers.get(socket.id);
      onlineUsers.delete(socket.id);
      if (info) userSocketMap.delete(info.userId);

      for (const [roomKey, mapUsers] of roomUsersMap.entries()) {
        if (mapUsers.has(info?.userId)) {
          mapUsers.delete(info.userId);
          io.to(roomKey).emit("roomUsers", Array.from(mapUsers.values()));
        }
      }
    });
  });

  return io;
};

export const getSocket = () => io;
export const getSocketIdByUserId = (userId) => userSocketMap.get(userId);
export { io };
