import { Op } from "sequelize";
import User from "../models/user.js";
import Message from "../models/message.js";
// import Room from "../models/room.js";
import { io } from "../config/socket.js";

export const getUsersForSidebar = async (req, res) => {
  try {
    const loggedInUserId = req.user.id;
    console.log("Logged in user ID:", loggedInUserId);
    const users = await User.findAll({
      where: { id: { [Op.ne]: loggedInUserId } },
      attributes: { exclude: ["password"] },
    });

    res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      users,
    });
  } catch (err) {
    console.error("getUsersForSidebar:", err);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};


export const getMessagesForRoom = async (req, res) => {
  try {
    const { roomId } = req.params;
    const messages = await Message.findAll({
      where: { roomId },
      include: [
        {
          model: User,
          as: "sender",
          attributes: ["id", "fullName"],
        },
      ],
      order: [["createdAt", "ASC"]],
    });

    res.status(200).json({
      success: true,
      message: "Messages fetched successfully",
      messages,
    });
  } catch (err) {
    console.error("getMessagesForRoom:", err);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const sendMessageToRoom = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { text } = req.body;
    const senderId = req.user.id;

    const newMessage = await Message.create({
      text,
      senderId,
      roomId,
    });

    const messageWithSender = await Message.findByPk(newMessage.id, {
      include: [
        {
          model: User,
          as: "sender",
          attributes: ["id", "fullName"],
        },
      ],
    });


    io.to(`room_${roomId}`).emit("newMessage", messageWithSender);

    res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: messageWithSender,
    });
  } catch (err) {
    console.error("sendMessageToRoom:", err);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
