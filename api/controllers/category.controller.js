import db from "../db/db.Mysql.js";
import { errorHandler } from "../utils/erros.js";

// CREATE CATEGORY
export const createCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    if (!name) return next(errorHandler(400, "O nome da categoria é obrigatório"));

    await db.query(
      "INSERT INTO categories (name, description) VALUES (?, ?)",
      [name, description || null]
    );

    res.status(201).json({ success: true, message: "Categoria criada com sucesso" });
  } catch (err) {
    next(err);
  }
};

// GET CATEGORY BY ID
export const getCategory = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [category] = await db.query("SELECT * FROM categories WHERE id = ?", [id]);

    if (category.length === 0) return next(errorHandler(404, "Categoria não encontrada"));

    res.status(200).json(category[0]);
  } catch (err) {
    next(err);
  }
};

// GET ALL CATEGORIES
export const getAllCategories = async (req, res, next) => {
  try {
    const [categories] = await db.query("SELECT * FROM categories");

    res.status(200).json({ success: true, data: categories });
  } catch (err) {
    next(err);
  }
};

// UPDATE CATEGORY
export const updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    const [category] = await db.query("SELECT * FROM categories WHERE id = ?", [id]);
    if (category.length === 0) return next(errorHandler(404, "Categoria não encontrada"));

    await db.query(
      "UPDATE categories SET name = ?, description = ? WHERE id = ?",
      [name || category[0].name, description || category[0].description, id]
    );

    res.status(200).json({ success: true, message: "Categoria atualizada com sucesso" });
  } catch (err) {
    next(err);
  }
};

// DELETE CATEGORY
export const deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [category] = await db.query("SELECT * FROM categories WHERE id = ?", [id]);
    if (category.length === 0) return next(errorHandler(404, "Categoria não encontrada"));

    await db.query("DELETE FROM categories WHERE id = ?", [id]);

    res.status(200).json({ success: true, message: "Categoria eliminada com sucesso" });
  } catch (err) {
    next(err);
  }
};
