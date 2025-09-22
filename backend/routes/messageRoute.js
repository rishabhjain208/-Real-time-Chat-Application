import express from "express";
import { getUsersForSidebar, getMessagesForRoom, sendMessageToRoom } from "../controller/message.js";
import { protectRoute } from "../middleware/verify.js";
const router = express.Router();

router.get("/users",protectRoute,  getUsersForSidebar);
router.get("/room/:roomId/messages", protectRoute, getMessagesForRoom);
router.post("/room/:roomId/send", protectRoute, sendMessageToRoom);

export default router;
