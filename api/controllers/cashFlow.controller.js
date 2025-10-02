import db from "../db/db.Mysql.js";
import { errorHandler } from "../utils/erros.js";

// CREATE CASH FLOW ENTRY
export const createCashFlow = async (req, res, next) => {
  try {
    const { type, description, amount } = req.body;

    if (!type || !amount) {
      return next(errorHandler(400, "Tipo e valor são obrigatórios"));
    }

    if (!['in','out'].includes(type)) {
      return next(errorHandler(400, "Tipo deve ser 'in' ou 'out'"));
    }

    await db.query(
      "INSERT INTO cash_flow (type, description, amount) VALUES (?, ?, ?)",
      [type, description || null, amount]
    );

    res.status(201).json({ success: true, message: "Registro de fluxo de caixa criado com sucesso" });
  } catch (err) {
    next(err);
  }
};

// GET CASH FLOW ENTRY BY ID
export const getCashFlow = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [entry] = await db.query("SELECT * FROM cash_flow WHERE id = ?", [id]);

    if (entry.length === 0) return next(errorHandler(404, "Registro não encontrado"));

    res.status(200).json(entry[0]);
  } catch (err) {
    next(err);
  }
};

// GET ALL CASH FLOW ENTRIES
export const getAllCashFlow = async (req, res, next) => {
  try {
    const [entries] = await db.query("SELECT * FROM cash_flow ORDER BY created_at DESC");

    res.status(200).json({ success: true, data: entries });
  } catch (err) {
    next(err);
  }
};

// UPDATE CASH FLOW ENTRY
export const updateCashFlow = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { type, description, amount } = req.body;

    const [entry] = await db.query("SELECT * FROM cash_flow WHERE id = ?", [id]);
    if (entry.length === 0) return next(errorHandler(404, "Registro não encontrado"));

    await db.query(
      "UPDATE cash_flow SET type = ?, description = ?, amount = ? WHERE id = ?",
      [type || entry[0].type, description || entry[0].description, amount || entry[0].amount, id]
    );

    res.status(200).json({ success: true, message: "Registro atualizado com sucesso" });
  } catch (err) {
    next(err);
  }
};

// DELETE CASH FLOW ENTRY
export const deleteCashFlow = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [entry] = await db.query("SELECT * FROM cash_flow WHERE id = ?", [id]);
    if (entry.length === 0) return next(errorHandler(404, "Registro não encontrado"));

    await db.query("DELETE FROM cash_flow WHERE id = ?", [id]);

    res.status(200).json({ success: true, message: "Registro deletado com sucesso" });
  } catch (err) {
    next(err);
  }
};
