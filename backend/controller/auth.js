import bcrypt from "bcrypt";
import User from "../models/user.js";
import { generateToken } from "../config/jwt.js";

export const signup = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    if (!fullName || !email || !password)
      return res.status(400).json({ message: "All fields are required" });

    if (password.length < 6)
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });

    const existing = await User.findOne({ where: { email } });
    if (existing)
      return res.status(400).json({ message: "Email already exists" });

    const hashed = await bcrypt.hash(password, 10);
    const newUser = await User.create({ fullName, email, password: hashed });
    const token = generateToken(newUser.id);
    return res.status(200).json({
      success: true,
      message: "User registered successfully",
      id: newUser.id,
      fullName: newUser.fullName,
      email: newUser.email,
      token: token,
    });
  } catch (err) {
    console.error("signup error:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res
        .status(400)
        .json({ message: "Email and password are required" });

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: "Invalid credentials" });
    const token = generateToken(user.id);
    return res.status(200).json({
      success: true,
      message: "Login successful",
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      token: token,
    });
  } catch (err) {
    console.error("login error:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) return res.status(400).json({ message: "User ID is required" });

    const user = await User.findOne({ 
      where: { id },
      attributes: ["id", "fullName", "email"] // only return needed fields
    });

    if (!user) return res.status(404).json({ message: "User not found" });

    return res.status(200).json({ success: true, user });
  } catch (err) {
    console.error("getUserById error:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
};