import db from "../db/db.Mysql.js";
import { errorHandler } from "../utils/erros.js";

// CREATE SALE
export const createSale = async (req, res, next) => {
  try {
    const { product_id, quantity } = req.body;

    if (!product_id || !quantity) {
      return next(errorHandler(400, "Produto e quantidade são obrigatórios"));
    }

    // Buscar produto para calcular o total
    const [product] = await db.query("SELECT price, quantity AS stock FROM products WHERE id = ?", [product_id]);
    if (product.length === 0) return next(errorHandler(404, "Produto não encontrado"));

    const prod = product[0];

    if (prod.stock < quantity) return next(errorHandler(400, "Quantidade em estoque insuficiente"));

    const total = prod.price * quantity;

    // Inserir venda
    await db.query(
      "INSERT INTO sales (user_id, product_id, quantity, total) VALUES (?, ?, ?, ?)",
      [req.user.id, product_id, quantity, total]
    );

    // Atualizar estoque do produto
    await db.query(
      "UPDATE products SET quantity = quantity - ? WHERE id = ?",
      [quantity, product_id]
    );

    res.status(201).json({ success: true, message: "Venda criada com sucesso", total });
  } catch (err) {
    next(err);
  }
};

// GET SALE BY ID
export const getSale = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [sale] = await db.query(
      `SELECT s.*, u.name AS user_name, p.name AS product_name 
       FROM sales s
       LEFT JOIN users u ON s.user_id = u.id
       LEFT JOIN products p ON s.product_id = p.id
       WHERE s.id = ?`,
      [id]
    );

    if (sale.length === 0) return next(errorHandler(404, "Venda não encontrada"));

    // Apenas o próprio usuário ou admin pode ver
    if (req.user.id !== sale[0].user_id && req.user.role !== "admin") {
      return next(errorHandler(403, "Não autorizado a ver esta venda"));
    }

    res.status(200).json(sale[0]);
  } catch (err) {
    next(err);
  }
};

// GET ALL SALES (admin vê todas, user vê só as dele)
export const getAllSales = async (req, res, next) => {
  try {
    let query = `
      SELECT s.*, u.name AS user_name, p.name AS product_name 
      FROM sales s
      LEFT JOIN users u ON s.user_id = u.id
      LEFT JOIN products p ON s.product_id = p.id
    `;
    let values = [];

    if (req.user.role === "sale") {
      query += " WHERE s.user_id = ?";
      values = [req.user.id];
    }

    const [sales] = await db.query(query, values);

    res.status(200).json({ success: true, data: sales });
  } catch (err) {
    next(err);
  }
};

// DELETE SALE
export const deleteSale = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [sale] = await db.query("SELECT * FROM sales WHERE id = ?", [id]);
    if (sale.length === 0) return next(errorHandler(404, "Venda não encontrada"));

    // Apenas o próprio usuário ou admin pode deletar
    if (req.user.id !== sale[0].user_id && req.user.role !== "admin") {
      return next(errorHandler(403, "Não autorizado a eliminar esta venda"));
    }

    await db.query("DELETE FROM sales WHERE id = ?", [id]);

    // Opcional: atualizar estoque de volta
    await db.query(
      "UPDATE products SET quantity = quantity + ? WHERE id = ?",
      [sale[0].quantity, sale[0].product_id]
    );

    res.status(200).json({ success: true, message: "Venda eliminada com sucesso" });
  } catch (err) {
    next(err);
  }
};
