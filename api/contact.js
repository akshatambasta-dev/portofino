import nodemailer from 'nodemailer';

/**
 * Shared Nodemailer SMTP transport & handler for /api/contact (Vercel & Node server).
 * Configure SMTP_USER and SMTP_PASS (Gmail App Password) in environment variables.
 */
export async function sendContactEmail({ name, email, message }) {
  const cleanName = String(name || '').trim().slice(0, 120);
  const cleanEmail = String(email || '').trim().slice(0, 160);
  const cleanMessage = String(message || '').trim().slice(0, 4000);

  if (!cleanName || !cleanEmail || !cleanMessage) {
    const err = new Error('Please fill in your name, email, and message.');
    err.statusCode = 400;
    throw err;
  }

  const smtpUser = process.env.SMTP_USER || 'akshatambast2007@gmail.com';
  const smtpPass = process.env.SMTP_PASS;
  const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
  const smtpPort = Number(process.env.SMTP_PORT || 465);
  const toAddress = process.env.CONTACT_TO || smtpUser;

  if (!smtpPass) {
    const err = new Error('SMTP_PASS is not configured on the server.');
    err.statusCode = 503;
    throw err;
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  await transporter.sendMail({
    from: `"Portfolio Inquiry — ${cleanName}" <${smtpUser}>`,
    to: toAddress,
    replyTo: cleanEmail,
    subject: `Portfolio Inquiry from ${cleanName}`,
    text: `Name / Organization: ${cleanName}\nReply Email: ${cleanEmail}\n\n${cleanMessage}`,
    html: `
      <div style="font-family: system-ui, -apple-system, sans-serif; color: #111; line-height: 1.6;">
        <h2 style="margin: 0 0 12px;">New Portfolio Inquiry</h2>
        <p style="margin: 4px 0;"><strong>Name:</strong> ${cleanName.replace(/</g, '&lt;')}</p>
        <p style="margin: 4px 0;"><strong>Email:</strong> ${cleanEmail.replace(/</g, '&lt;')}</p>
        <hr style="border: 0; border-top: 1px solid #ddd; margin: 16px 0;" />
        <p style="white-space: pre-wrap;">${cleanMessage.replace(/</g, '&lt;')}</p>
      </div>
    `,
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    await sendContactEmail(body);
    res.status(200).json({ ok: true });
  } catch (err) {
    const status = err.statusCode || 500;
    res.status(status).json({ error: err.message || 'Failed to send email' });
  }
}
