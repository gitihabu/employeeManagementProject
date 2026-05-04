/**
 * Email utility.
 * Uses Nodemailer
 */
const nodemailer = require('nodemailer');

const smtpConfigured = () => Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

const sendEmail = async ({ to, subject, html, text }) => {
  if (!smtpConfigured()) {
    console.log('\n--- Mock Email ---');
    console.log('To:', to);
    console.log('Subject:', subject);
    console.log(text || html);
    console.log('--- End Mock Email ---\n');
    return { mocked: true };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  return transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to,
    subject,
    text,
    html,
  });
};

module.exports = { sendEmail };
