import express from "express";
import { getProdutosSemelhantes } from "../controllers/semelhante.controller.js";

const router = express.Router();

// Rota para buscar produtos semelhantes
router.get("/:id", getProdutosSemelhantes);

export default router;
