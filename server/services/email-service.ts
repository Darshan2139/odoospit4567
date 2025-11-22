import nodemailer from "nodemailer";

interface EmailOptions {
  to: string;
  subject: string;
  htmlContent: string;
  textContent: string;
}

let transporter: nodemailer.Transporter | null = null;

const initializeTransporter = () => {
  if (transporter) return transporter;

  const mailService = process.env.MAIL_SERVICE || "gmail";
  const mailHost = process.env.MAIL_HOST || "smtp.gmail.com";
  const mailPort = parseInt(process.env.MAIL_PORT || "587");
  const mailUser = process.env.MAIL_USER;
  const mailPassword = process.env.MAIL_PASSWORD;
  const mailFromName = process.env.MAIL_FROM_NAME || "StockMaster";

  if (!mailUser || !mailPassword) {
    console.warn("Email service not configured. Set MAIL_USER and MAIL_PASSWORD environment variables.");
    return null;
  }

  transporter = nodemailer.createTransport({
    host: mailHost,
    port: mailPort,
    secure: mailPort === 465,
    auth: {
      user: mailUser,
      pass: mailPassword,
    },
  });

  return transporter;
};

export const sendEmail = async (options: EmailOptions): Promise<boolean> => {
  try {
    const transport = initializeTransporter();
    if (!transport) {
      console.error("Email service not configured");
      return false;
    }

    const mailFromName = process.env.MAIL_FROM_NAME || "StockMaster";
    const mailUser = process.env.MAIL_USER || "";

    const result = await transport.sendMail({
      from: `${mailFromName} <${mailUser}>`,
      to: options.to,
      subject: options.subject,
      html: options.htmlContent,
      text: options.textContent,
    });

    console.log(`Email sent successfully to ${options.to}:`, result.messageId);
    return true;
  } catch (error) {
    console.error("Error sending email:", error);
    return false;
  }
};

export const verifyEmailConfig = async (): Promise<boolean> => {
  try {
    const transport = initializeTransporter();
    if (!transport) return false;

    await transport.verify();
    console.log("Email service configured and verified successfully");
    return true;
  } catch (error) {
    console.error("Email service verification failed:", error);
    return false;
  }
};
