import express from "express";
import { verifyToken } from "../utils/verifyToken.js";
import { 
  createCategory, 
  getCategory, 
  getAllCategories, 
  updateCategory, 
  deleteCategory 
} from "../controllers/category.controller.js";

const router = express.Router();

// Todas as rotas precisam de autenticação
router.post("/", verifyToken, createCategory);         // Criar categoria
router.get("/:id", verifyToken, getCategory);         // Ver categoria específica
router.get("/", verifyToken, getAllCategories);       // Listar todas as categorias
router.put("/:id", verifyToken, updateCategory);      // Atualizar categoria
router.delete("/:id", verifyToken, deleteCategory);   // Deletar categoria

export default router;
