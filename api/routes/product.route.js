import express from "express";
import { verifyToken } from "../utils/verifyToken.js";
import { 
  createProduct, updateProduct, deleteProduct, 
  getProduct, getAllProducts 
} from "../controllers/product.controller.js";

const router = express.Router();

// Todas as rotas precisam estar autenticadas
router.post("/", verifyToken, createProduct);
router.put("/:id", verifyToken, updateProduct);
router.delete("/:id", verifyToken, deleteProduct);
router.get("/:id", verifyToken, getProduct);
router.get("/", verifyToken, getAllProducts);

export default router;
