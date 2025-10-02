import db from "../db/db.Mysql.js"; // conexão mysql2

// Buscar produtos semelhantes
export const getProdutosSemelhantes = async (req, res) => {
  try {
    const { id } = req.params;

    console.log("Buscando produtos semelhantes para:", id);

    // Busca o produto atual
    const [rows] = await db.query("SELECT * FROM products WHERE id = ?", [id]);
    const current = rows[0];

    if (!current) {
      return res.status(404).json({ success: false, message: "Produto não encontrado" });
    }

    let query = "";
    let values = [];

    if (current.category) {
      // Se tem categoria, pega produtos da mesma categoria
      query = "SELECT * FROM products WHERE id != ? AND category = ? LIMIT 4";
      values = [id, current.category];
    } else if (current.type) {
      // Senão, pega pelo mesmo tipo
      query = "SELECT * FROM products WHERE id != ? AND type = ? LIMIT 4";
      values = [id, current.type];
    } else {
      // Último fallback: por quantidade aproximada
      query = "SELECT * FROM products WHERE id != ? AND ABS(quantity - ?) <= 5 LIMIT 4";
      values = [id, current.quantity];
    }

    const [similares] = await db.query(query, values);

    // Normaliza imageUrls (caso venha como JSON string → array)
    const normalized = similares.map((item) => {
      let parsedImages = [];
      try {
        if (typeof item.imageUrls === "string") {
          parsedImages = JSON.parse(item.imageUrls);
        } else if (Array.isArray(item.imageUrls)) {
          parsedImages = item.imageUrls;
        }
      } catch (e) {
        console.warn("Erro ao parsear imageUrls:", e);
      }

      return {
        ...item,
        imageUrls: parsedImages,
      };
    });

    res.json(normalized);
  } catch (err) {
    console.error("Erro ao buscar produtos semelhantes:", err);
    res.status(500).json({ success: false, message: "Erro no servidor" });
  }
};
