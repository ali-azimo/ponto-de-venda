import db from "../db/db.Mysql.js";
import { errorHandler } from "../utils/erros.js";

// REGISTER LOGIN HISTORY
export const createLoginHistory = async (req, res, next) => {
  try {
    const userId = req.user.id;

    await db.query(
      "INSERT INTO login_history (user_id) VALUES (?)",
      [userId]
    );

    res.status(201).json({ success: true, message: "Login registrado com sucesso" });
  } catch (err) {
    next(err);
  }
};

// GET LOGIN HISTORY BY USER
export const getLoginHistoryByUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (req.user.id !== parseInt(id) && req.user.role !== "admin") {
      return next(errorHandler(403, "Não autorizado a ver este histórico"));
    }

    const [history] = await db.query(
      "SELECT id, user_id, login_time FROM login_history WHERE user_id = ? ORDER BY login_time DESC",
      [id]
    );

    res.status(200).json({ success: true, data: history });
  } catch (err) {
    next(err);
  }
};

// GET ALL LOGIN HISTORY (admin)
export const getAllLoginHistory = async (req, res, next) => {
  try {
    if (req.user.role !== "admin") {
      return next(errorHandler(403, "Apenas administradores podem ver todo o histórico"));
    }

    const [history] = await db.query(
      "SELECT lh.id, lh.user_id, u.name AS user_name, lh.login_time FROM login_history lh LEFT JOIN users u ON lh.user_id = u.id ORDER BY lh.login_time DESC"
    );

    res.status(200).json({ success: true, data: history });
  } catch (err) {
    next(err);
  }
};
