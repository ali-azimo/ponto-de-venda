import express from "express";
import { verifyToken } from "../utils/verifyToken.js";
import { 
  createCashFlow,
  getCashFlow,
  getAllCashFlow,
  updateCashFlow,
  deleteCashFlow
} from "../controllers/cashFlow.controller.js";

const router = express.Router();

// Todas as rotas precisam de autenticação
router.post("/", verifyToken, createCashFlow);        // Criar registro
router.get("/:id", verifyToken, getCashFlow);        // Ver registro específico
router.get("/", verifyToken, getAllCashFlow);        // Listar todos os registros
router.put("/:id", verifyToken, updateCashFlow);     // Atualizar registro
router.delete("/:id", verifyToken, deleteCashFlow);  // Deletar registro

export default router;
