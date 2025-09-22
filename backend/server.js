import express from "express";
import dotenv from "dotenv";
dotenv.config();

import cookieParser from "cookie-parser";
import cors from "cors";
import http from "http";

import { connectDB } from "./config/db.js";
import { initSocket } from "./config/socket.js";

import authRoutes from "./routes/authRoute.js";
import messageRoutes from "./routes/messageRoute.js";

import Room from "./models/room.js";

const app = express();
const server = http.createServer(app);
const io = initSocket(server);

app.use(express.json({ limit: "10mb" }));
app.use(cookieParser());
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || origin.startsWith("http://localhost")) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true
}));


app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);


app.get("/api/rooms", async (req, res) => {
  try {
    const rooms = await Room.findAll();
    res.json({ rooms });
  } catch (err) {
    console.error("rooms fetch err:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, async () => {
  console.log(`Server listening on ${PORT}`);
  await connectDB();

  const defaultRooms = ["General", "Tech", "Random"];
  for (const name of defaultRooms) {
    const [room, created] = await Room.findOrCreate({ where: { name } });
  }
});
