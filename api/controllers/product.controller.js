import db from "../db/db.Mysql.js";
import { errorHandler } from "../utils/erros.js";

// 📌 CREATE PRODUCT (apenas admin ou sale)
export const createProduct = async (req, res, next) => {
  try {
    const { name, description, quantity, price, category_id, photo } = req.body;

    if (!name || !price) {
      return next(errorHandler(400, "Nome e preço são obrigatórios"));
    }

    // Se for sale, ele só pode criar produtos em nome próprio
    const userId = req.user.role === "sale" ? req.user.id : req.body.user_id || req.user.id;

    await db.query(
      `INSERT INTO products (user_id, category_id, name, description, quantity, price, photo) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, category_id || null, name, description || null, quantity || 0, price, photo || null]
    );

    res.status(201).json({ success: true, message: "Produto criado com sucesso" });
  } catch (err) {
    next(err);
  }
};

// 📌 UPDATE PRODUCT
export const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, quantity, price, category_id, photo } = req.body;

    // Verifica se o produto existe
    const [product] = await db.query("SELECT * FROM products WHERE id = ?", [id]);
    if (product.length === 0) {
      return next(errorHandler(404, "Produto não encontrado"));
    }

    // Apenas admin ou o dono do produto (sale)
    if (req.user.role !== "admin" && req.user.id !== product[0].user_id) {
      return next(errorHandler(403, "Não autorizado a atualizar este produto"));
    }

    await db.query(
      `UPDATE products 
       SET name = ?, description = ?, quantity = ?, price = ?, category_id = ?, photo = ?
       WHERE id = ?`,
      [name, description, quantity, price, category_id, photo, id]
    );

    res.status(200).json({ success: true, message: "Produto atualizado com sucesso" });
  } catch (err) {
    next(err);
  }
};

// 📌 DELETE PRODUCT
export const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [product] = await db.query("SELECT * FROM products WHERE id = ?", [id]);
    if (product.length === 0) {
      return next(errorHandler(404, "Produto não encontrado"));
    }

    if (req.user.role !== "admin" && req.user.id !== product[0].user_id) {
      return next(errorHandler(403, "Não autorizado a eliminar este produto"));
    }

    await db.query("DELETE FROM products WHERE id = ?", [id]);

    res.status(200).json({ success: true, message: "Produto eliminado com sucesso" });
  } catch (err) {
    next(err);
  }
};

// 📌 GET PRODUCT BY ID
export const getProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [product] = await db.query(
      `SELECT p.*, c.name AS category, u.name AS user 
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN users u ON p.user_id = u.id
       WHERE p.id = ?`,
      [id]
    );

    if (product.length === 0) {
      return next(errorHandler(404, "Produto não encontrado"));
    }

    res.status(200).json(product[0]);
  } catch (err) {
    next(err);
  }
};

// 📌 GET ALL PRODUCTS (admin vê todos, sale só os dele)
export const getAllProducts = async (req, res, next) => {
  try {
    let query = `
      SELECT p.id, p.name, p.description, p.quantity, p.price, p.photo, p.date_entry, 
             c.name AS category, u.name AS user
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN users u ON p.user_id = u.id
    `;
    let values = [];

    if (req.user.role === "sale") {
      query += " WHERE p.user_id = ?";
      values = [req.user.id];
    }

    const [products] = await db.query(query, values);

    res.status(200).json({ success: true, data: products });
  } catch (err) {
    next(err);
  }
};
