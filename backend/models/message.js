import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";
import User from "../models/user.js";
import Room from "../models/room.js";

const Message = sequelize.define("Message", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  text: { type: DataTypes.TEXT },

}, { timestamps: true });

User.hasMany(Message, { foreignKey: "senderId", as: "sentMessages" });
Message.belongsTo(User, { foreignKey: "senderId", as: "sender" });

Room.hasMany(Message, { foreignKey: "roomId", as: "roomMessages" });
Message.belongsTo(Room, { foreignKey: "roomId", as: "room" });

export default Message;
