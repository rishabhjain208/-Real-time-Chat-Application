import Sequelize from "sequelize";

export const sequelize = new Sequelize(
  process.env.MYSQL_DB || "chat_app",
  process.env.MYSQL_USER || "root",
  process.env.MYSQL_PASSWORD || "Rishabh@1",
  {
    host: process.env.MYSQL_HOST || "localhost",
    port: 3306,
    dialect: "mysql",
    dialectOptions: {
      connectTimeout: 10000
    },
    logging: false,
  }
);

export const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log("MySQL connected");
    await sequelize.sync({ alter: true });
    console.log("Tables synced");
  } catch (error) {
    console.error("DB connection failed:", error);
  }
};
