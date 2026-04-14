import nodemailer from 'nodemailer';

import { getServerEnv } from '@/lib/server/env';

let transporter: ReturnType<typeof nodemailer.createTransport> | null = null;

function getTransporter() {
  if (transporter) {
    return transporter;
  }

  const env = getServerEnv();

  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });

  return transporter;
}

export async function sendOtpEmail(
  email: string,
  otp: string,
  purpose: 'verify-email' | 'reset-password',
) {
  const title =
    purpose === 'reset-password' ? 'Reset your password' : 'Verify your email';
  const description =
    purpose === 'reset-password'
      ? 'Use the code below to reset your password.'
      : 'Use the code below to continue creating your account.';
  const env = getServerEnv();

  await getTransporter().sendMail({
    from: env.SMTP_FROM,
    to: email,
    subject: title,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #0f172a;">
        <h2 style="margin-bottom: 8px;">Your verification code</h2>
        <p>${description}</p>
        <div style="font-size: 32px; font-weight: 700; letter-spacing: 8px; margin: 24px 0;">${otp}</div>
        <p>This code expires in 10 minutes.</p>
      </div>
    `,
  });
}
