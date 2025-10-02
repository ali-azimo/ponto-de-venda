import nodemailer from "nodemailer";

export const sendEmail = async (to, subject, html) => {
  try {
    // Transporter: usa SMTP (exemplo com Gmail, mas pode ser outro provedor)
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: process.env.SMTP_PORT || 587,
      secure: false, // true para 465, false para outros
      auth: {
        user: process.env.SMTP_USER, // teu email
        pass: process.env.SMTP_PASS, // tua senha ou app password
      },
    });

    // Configuração do email
    const mailOptions = {
      from: `"Ponto de vendas" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
    };

    // Enviar email
    const info = await transporter.sendMail(mailOptions);
    console.log("📧 Email enviado:", info.messageId);

    return info;
  } catch (err) {
    console.error("Erro ao enviar email:", err);
    throw new Error("Erro ao enviar email");
  }
};
