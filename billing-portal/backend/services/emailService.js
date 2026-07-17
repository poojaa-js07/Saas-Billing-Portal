const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendEmail = async ({ to, subject, html }) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html,
    });
  } catch (err) {
    // Don't crash requests if email fails - log and continue.
    console.error('Email send failed:', err.message);
  }
};

const sendWelcomeEmail = (to, name) =>
  sendEmail({
    to,
    subject: 'Welcome to Billing Portal',
    html: `<h2>Welcome, ${name}!</h2><p>Your account has been created successfully.</p>`,
  });

const sendVerificationEmail = (to, verifyUrl) =>
  sendEmail({
    to,
    subject: 'Verify your email',
    html: `<p>Click below to verify your email:</p><a href="${verifyUrl}">${verifyUrl}</a>`,
  });

const sendPasswordResetEmail = (to, resetUrl) =>
  sendEmail({
    to,
    subject: 'Reset your password',
    html: `<p>Click below to reset your password. This link expires in 30 minutes.</p><a href="${resetUrl}">${resetUrl}</a>`,
  });

const sendInvoiceEmail = (to, invoiceNumber, pdfBuffer) =>
  transporter
    .sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject: `Invoice ${invoiceNumber}`,
      html: `<p>Please find attached invoice ${invoiceNumber}.</p>`,
      attachments: [{ filename: `${invoiceNumber}.pdf`, content: pdfBuffer }],
    })
    .catch((err) => console.error('Invoice email failed:', err.message));

const sendPaymentReminderEmail = (to, invoiceNumber, dueAmount) =>
  sendEmail({
    to,
    subject: `Payment Reminder - Invoice ${invoiceNumber}`,
    html: `<p>This is a reminder that ₹${dueAmount} is pending for invoice ${invoiceNumber}.</p>`,
  });

const sendSubscriptionExpiryEmail = (to, plan, expiryDate) =>
  sendEmail({
    to,
    subject: 'Subscription Expiry Reminder',
    html: `<p>Your ${plan} plan expires on ${new Date(expiryDate).toDateString()}. Please renew to avoid service interruption.</p>`,
  });

module.exports = {
  sendEmail,
  sendWelcomeEmail,
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendInvoiceEmail,
  sendPaymentReminderEmail,
  sendSubscriptionExpiryEmail,
};
