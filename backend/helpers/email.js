import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();
// asdasd
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';
const SMTP_HOST = process.env.SMTP_HOST;
const SMTP_PORT = Number(process.env.SMTP_PORT || 587);
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;
const EMAIL_FROM = process.env.EMAIL_FROM || `Persone <no-reply@${FRONTEND_URL.replace(/^https?:\/\//, '')}>`;

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.warn('⚠️ SMTP is not configured. Emails will be logged to console.');
    return null;
  }

  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_PORT === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });

  return transporter;
}

/**
 * Sends an email using SMTP or logs to console as fallback
 */
export async function sendEmail({ to, subject, html }) {
  if (!to) {
    console.error('sendEmail Error: Recipient email is missing');
    return;
  }

  const client = getTransporter();

  if (!client) {
    console.log(`[EMAIL SEND SIMULATION]
To: ${to}
Subject: ${subject}
Content: ${html.replace(/<[^>]*>/g, ' ').substring(0, 500)}...
---------------------------------------`);
    return;
  }

  try {
    await client.sendMail({
      from: EMAIL_FROM,
      to,
      subject,
      html,
    });
    console.log(`✔ Email sent to ${to}: "${subject}"`);
  } catch (err) {
    console.error(`❌ Failed to send email to ${to}:`, err.message);
  }
}
