import express from "express";
import { verifyToken } from "../utils/verifyToken.js";
import { 
  createLoginHistory, 
  getLoginHistoryByUser, 
  getAllLoginHistory 
} from "../controllers/loginHistory.controller.js";

const router = express.Router();

// Registrar login
router.post("/", verifyToken, createLoginHistory);

// Consultar histórico do próprio usuário ou por ID
router.get("/user/:id", verifyToken, getLoginHistoryByUser);

// Consultar todo o histórico (admin)
router.get("/", verifyToken, getAllLoginHistory);

export default router;
