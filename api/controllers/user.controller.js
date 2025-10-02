import db from "../db/db.Mysql.js";
import { errorHandler } from "../utils/erros.js";

// UPDATE USER
export const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email, phone, avatar } = req.body;

    if (req.user.id !== parseInt(id) && req.user.role !== "admin") {
      return next(errorHandler(403, "Não autorizado a atualizar este utilizador"));
    }

    await db.query(
      "UPDATE users SET name = ?, email = ?, phone = ?, avatar = ? WHERE id = ?",
      [name, email, phone || null, avatar || null, id]
    );

    res.status(200).json({ message: "Utilizador atualizado com sucesso" });
  } catch (err) {
    next(err);
  }
};

// DELETE USER
export const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (req.user.id !== parseInt(id) && req.user.role !== "admin") {
      return next(errorHandler(403, "Não autorizado a eliminar este utilizador"));
    }

    await db.query("DELETE FROM users WHERE id = ?", [id]);

    res.status(200).json({ message: "Utilizador eliminado com sucesso" });
  } catch (err) {
    next(err);
  }
};

// SIGN OUT
export const signOut = async (req, res, next) => {
  try {
    // No backend apenas removemos o cookie (se existir)
    res.clearCookie("access_token");
    res.status(200).json({ message: "Sessão terminada com sucesso" });
  } catch (err) {
    next(err);
  }
};

// GET USER
export const getUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (req.user.id !== parseInt(id) && req.user.role !== "admin") {
      return next(errorHandler(403, "Não autorizado a ver este utilizador"));
    }

    const [user] = await db.query(
      "SELECT id, name, email, phone, avatar, role, created_at FROM users WHERE id = ?",
      [id]
    );

    if (user.length === 0) {
      return next(errorHandler(404, "Utilizador não encontrado"));
    }

    res.status(200).json(user[0]);
  } catch (err) {
    next(err);
  }
};

// GET ALL USERS
export const getAllUsers = async (req, res, next) => {
  try {
    if (req.user.role !== "admin") {
      return next(errorHandler(403, "Apenas administradores podem ver todos os utilizadores"));
    }

    const [users] = await db.query(
      "SELECT id, name, email, phone, avatar, role, created_at FROM users"
    );

    res.status(200).json({ success: true, data: users });
  } catch (err) {
    next(err);
  }
};

// GET CADASTROS DE PRODUTOS (produtos registados pelo utilizador)
export const getProductsByUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (req.user.id !== parseInt(id) && req.user.role !== "admin") {
      return next(errorHandler(403, "Não autorizado a ver produtos deste utilizador"));
    }

    const [products] = await db.query(
      "SELECT * FROM products WHERE category_id = ?",
      [id]
    );

    res.status(200).json(products);
  } catch (err) {
    next(err);
  }
};
