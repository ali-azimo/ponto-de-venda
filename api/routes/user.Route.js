import express from "express";
import { verifyToken } from "../utils/verifyToken.js";
import { 
  updateUser,
  deleteUser,
  signOut,
  getUser,
  getAllUsers,
  getProductsByUser
} from "../controllers/user.controller.js";

const router = express.Router();

// 🔑 USER CRUD
router.put("/:id", verifyToken, updateUser);        // Atualizar usuário
router.delete("/:id", verifyToken, deleteUser);     // Apagar usuário
router.get("/:id", verifyToken, getUser);           // Ver usuário específico
router.get("/", verifyToken, getAllUsers);          // Listar todos os usuários (admin)
router.post("/signout", verifyToken, signOut);      // Logout do usuário

// 📦 PRODUTOS DO USUÁRIO
router.get("/:id/products", verifyToken, getProductsByUser); // Produtos cadastrados pelo usuário

export default router;
