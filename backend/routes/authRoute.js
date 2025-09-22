import express from "express";
import { signup, login, getUserById } from "../controller/auth.js";


const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.get("/:id/user", getUserById);

export default router;
