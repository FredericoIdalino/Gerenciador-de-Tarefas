"use server";

import { env } from "@/lib/env";
import nodemailer from "nodemailer";

// Configurar Nodemailer
const getNodemailerTransporter = () => {
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    console.error("Configuração SMTP incompleta. Verifique as variáveis de ambiente:");
    console.error("SMTP_HOST:", env.SMTP_HOST ? "✓" : "✗");
    console.error("SMTP_USER:", env.SMTP_USER ? "✓" : "✗");
    console.error("SMTP_PASS:", env.SMTP_PASS ? "✓" : "✗");
    return null;
  }

  const port = parseInt(env.SMTP_PORT || "587");
  const isSecure = port === 465;

  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: port,
    secure: isSecure,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
    // Adicionar opções para melhor compatibilidade
    tls: {
      rejectUnauthorized: false, // Para desenvolvimento/testes
    },
  });
};

export async function sendPasswordResetEmail({
  email,
  token,
  name,
}: {
  email: string;
  token: string;
  name?: string | null;
}) {
  const resetUrl = `${env.NEXTAUTH_URL || "http://localhost:3000"}/auth/reset-password?token=${token}`;
  const userName = name || "Usuário";

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Recuperação de Senha</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0;">Recuperação de Senha</h1>
        </div>
        <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
          <p>Olá, ${userName}!</p>
          <p>Recebemos uma solicitação para redefinir a senha da sua conta.</p>
          <p>Clique no botão abaixo para criar uma nova senha:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
              Redefinir Senha
            </a>
          </div>
          <p style="font-size: 12px; color: #666;">
            Ou copie e cole este link no seu navegador:<br>
            <a href="${resetUrl}" style="color: #667eea; word-break: break-all;">${resetUrl}</a>
          </p>
          <p style="font-size: 12px; color: #666; margin-top: 30px;">
            Este link expira em 1 hora. Se você não solicitou esta recuperação, ignore este email.
          </p>
        </div>
      </body>
    </html>
  `;

  const text = `
    Olá, ${userName}!
    
    Recebemos uma solicitação para redefinir a senha da sua conta.
    
    Clique no link abaixo para criar uma nova senha:
    ${resetUrl}
    
    Este link expira em 1 hora. Se você não solicitou esta recuperação, ignore este email.
  `;

  // Usar Nodemailer
  const transporter = getNodemailerTransporter();
  
  if (!transporter) {
    // Se não estiver configurado, apenas logar (para desenvolvimento)
    console.log("⚠️ SMTP não configurado. Email de recuperação de senha (desenvolvimento):");
    console.log("Para:", email);
    console.log("Token:", token);
    console.log("URL:", resetUrl);
    console.log("\nPara configurar o SMTP, adicione no .env:");
    console.log("SMTP_HOST=smtp.gmail.com (ou seu servidor SMTP)");
    console.log("SMTP_PORT=587");
    console.log("SMTP_USER=seu-email@gmail.com");
    console.log("SMTP_PASS=sua-senha-de-app");
    
    return { success: true };
  }

  try {
    console.log("📧 Enviando email de recuperação de senha...");
    console.log("De:", env.SMTP_USER);
    console.log("Para:", email);
    
    const info = await transporter.sendMail({
      from: `"Gerenciador de Tarefas" <${env.SMTP_USER}>`,
      to: email,
      subject: "Recuperação de Senha - Gerenciador de Tarefas",
      html,
      text,
    });

    console.log("✅ Email enviado com sucesso!");
    console.log("Message ID:", info.messageId);
    
    return { success: true };
  } catch (error) {
    console.error("❌ Erro ao enviar email via Nodemailer:", error);
    
    // Mensagem de erro mais detalhada
    if (error instanceof Error) {
      console.error("Detalhes do erro:", error.message);
      throw new Error(`Falha ao enviar email: ${error.message}`);
    }
    
    throw new Error("Falha ao enviar email de recuperação de senha");
  }
}

