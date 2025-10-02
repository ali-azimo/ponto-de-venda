import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken";
import db from "../db/db.Mysql.js";
import { errorHandler } from "../utils/erros.js";
import { sendEmail } from "../utils/mailer.js";

// SIGNUP (público) - sempre role "sale"
export const signup = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password || !phone) {
      return next(errorHandler(400, "Todos os campos são obrigatórios"));
    }

    const [existingUser] = await db.query("SELECT id FROM users WHERE email = ?", [email]);
    if (existingUser.length > 0) {
      return next(errorHandler(400, "Email já registado"));
    }

    const hashedPassword = bcryptjs.hashSync(password, 10);
    const finalRole = "sale";

    await db.query(
      "INSERT INTO users (name, email, password, phone, role) VALUES (?, ?, ?, ?, ?)",
      [name, email, hashedPassword, phone, finalRole]
    );

    res.status(201).json({
      success: true,
      message: "Conta criada com sucesso",
      role: finalRole
    });
  } catch (err) {
    next(err);
  }
};

// CREATE USER BY ADMIN
export const createUserByAdmin = async (req, res, next) => {
  try {
    if (req.user.role !== "admin") {
      return next(errorHandler(403, "Apenas administradores podem criar utilizadores"));
    }

    const { name, email, password, role, phone, avatar } = req.body;

    if (!name || !email || !password || !role) {
      return next(errorHandler(400, "Todos os campos obrigatórios devem ser preenchidos"));
    }

    const [existingUser] = await db.query("SELECT id FROM users WHERE email = ?", [email]);
    if (existingUser.length > 0) {
      return next(errorHandler(400, "Email já registado"));
    }

    const hashedPassword = bcryptjs.hashSync(password, 10);

    await db.query(
      "INSERT INTO users (name, email, password, phone, avatar, role) VALUES (?, ?, ?, ?, ?, ?)",
      [name, email, hashedPassword, phone || null, avatar || null, role]
    );

    // Enviar credenciais por email
    await sendEmail(
      email,
      "Bem-vindo ao Sistema",
      `
        <h2>Olá, ${name} 👋</h2>
        <p>A sua conta foi criada com sucesso.</p>
        <p><b>Email:</b> ${email}</p>
        <p><b>Password:</b> ${password}</p>
        <p>Recomendamos alterar a password no primeiro login.</p>
      `
    );

    res.status(201).json({
      success: true,
      message: "Conta criada e email enviado com sucesso",
      role
    });
  } catch (err) {
    next(err);
  }
};

// SIGNIN
export const signin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(errorHandler(400, "Email e password são obrigatórios"));
    }

    const [users] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
    if (users.length === 0) {
      return next(errorHandler(404, "Utilizador não encontrado"));
    }

    const user = users[0];
    const validPassword = bcryptjs.compareSync(password, user.password);
    if (!validPassword) {
      return next(errorHandler(400, "Credenciais inválidas"));
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.cookie("access_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    const { password: _, ...userWithoutPassword } = user;

    res.status(200).json({
      success: true,
      message: "Login realizado com sucesso",
      user: userWithoutPassword,
      token
    });
  } catch (err) {
    next(errorHandler(500, "Erro interno do servidor"));
  }
};

// GOOGLE AUTH (sempre "sale")
export const google = async (req, res, next) => {
  try {
    const { email, name, avatar } = req.body;

    const [user] = await db.query("SELECT * FROM users WHERE email = ?", [email]);

    let newUser;
    if (user.length > 0) {
      newUser = user[0];
    } else {
      const randomPassword = bcryptjs.hashSync(Math.random().toString(36).slice(-8), 10);
      await db.query(
        "INSERT INTO users (name, email, password, avatar, role) VALUES (?, ?, ?, ?, ?)",
        [name, email, randomPassword, avatar || null, "sale"]
      );

      const [createdUser] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
      newUser = createdUser[0];
    }

    const token = jwt.sign(
      { id: newUser.id, role: newUser.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    const { password, ...rest } = newUser;
    res.status(200).json({ token, user: rest });
  } catch (err) {
    next(err);
  }
};
