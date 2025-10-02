import express from "express";
import { signup, signin, google, createUserByAdmin } from "../controllers/auth.controller.js";
import { verifyToken } from "../utils/verifyToken.js";

const router = express.Router();

// SIGNUP (público)
router.post("/signup", signup);

// SIGNIN
router.post("/signin", signin);

// GOOGLE AUTH
router.post("/google", google);

// CREATE USER BY ADMIN (precisa token e ser admin)
router.post("/create", verifyToken, createUserByAdmin);

export default router;
