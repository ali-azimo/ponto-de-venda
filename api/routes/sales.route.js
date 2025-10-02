import express from "express";
import { verifyToken } from "../utils/verifyToken.js";
import { 
  createSale, getSale, getAllSales, deleteSale 
} from "../controllers/sales.controller.js";

const router = express.Router();

// Todas as rotas precisam de autenticação
router.post("/", verifyToken, createSale);       // Criar venda
router.get("/:id", verifyToken, getSale);       // Ver venda específica
router.get("/", verifyToken, getAllSales);      // Listar vendas
router.delete("/:id", verifyToken, deleteSale); // Deletar venda

export default router;
