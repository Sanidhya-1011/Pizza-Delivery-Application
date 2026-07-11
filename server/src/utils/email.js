const nodemailer = require('nodemailer');

const createTransporter = () => {
  console.log("EMAIL_USER:", process.env.EMAIL_USER);
console.log("EMAIL_PASS EXISTS:", !!process.env.EMAIL_PASS);
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

const sendVerificationEmail = async (email, name, token) => {
  const transporter = createTransporter();
  const verificationUrl = `${process.env.CLIENT_URL}/verify-email/${token}`;

  const mailOptions = {
    from: `"🍕 PizzaHub" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Verify Your Email — PizzaHub',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #1a1a2e; color: #fff; padding: 40px; border-radius: 12px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #ff6b35; font-size: 32px;">🍕 PizzaHub</h1>
        </div>
        <h2 style="color: #e94560;">Welcome, ${name}!</h2>
        <p style="color: #ccc; line-height: 1.6;">Thanks for signing up! Please verify your email address to get started.</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${verificationUrl}" 
             style="background: linear-gradient(135deg, #ff6b35, #e94560); color: white; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px;">
            ✅ Verify Email
          </a>
        </div>
        <p style="color: #888; font-size: 12px;">This link expires in 24 hours. If you didn't sign up, ignore this email.</p>
        <hr style="border-color: #333; margin: 20px 0;" />
        <p style="color: #888; font-size: 12px; text-align: center;">© 2024 PizzaHub. All rights reserved.</p>
      </div>
    `,
  };

  try {
  const info = await transporter.sendMail(mailOptions);
  console.log("✅ Verification email sent");
  console.log(info.response);
} catch (error) {
  console.error("❌ Verification email error:");
  console.error(error);
}
};

const sendPasswordResetEmail = async (email, name, token) => {
  const transporter = createTransporter();
  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${token}`;

  const mailOptions = {
    from: `"🍕 PizzaHub" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Reset Your Password — PizzaHub',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #1a1a2e; color: #fff; padding: 40px; border-radius: 12px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #ff6b35; font-size: 32px;">🍕 PizzaHub</h1>
        </div>
        <h2 style="color: #e94560;">Password Reset Request</h2>
        <p style="color: #ccc; line-height: 1.6;">Hi ${name}, we received a request to reset your password.</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" 
             style="background: linear-gradient(135deg, #ff6b35, #e94560); color: white; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px;">
            🔐 Reset Password
          </a>
        </div>
        <p style="color: #888; font-size: 12px;">This link expires in 1 hour. If you didn't request this, ignore this email.</p>
        <hr style="border-color: #333; margin: 20px 0;" />
        <p style="color: #888; font-size: 12px; text-align: center;">© 2024 PizzaHub. All rights reserved.</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

const sendLowStockAlert = async (items) => {
  const transporter = createTransporter();
  const itemsList = items.map(item =>
    `<tr>
      <td style="padding: 8px 16px; border-bottom: 1px solid #333;">${item.name}</td>
      <td style="padding: 8px 16px; border-bottom: 1px solid #333; text-transform: capitalize;">${item.category}</td>
      <td style="padding: 8px 16px; border-bottom: 1px solid #333; color: #e94560; font-weight: bold;">${item.stock} ${item.unit}</td>
      <td style="padding: 8px 16px; border-bottom: 1px solid #333; color: #888;">${item.threshold} ${item.unit}</td>
    </tr>`
  ).join('');

  const mailOptions = {
    from: `"🍕 PizzaHub Inventory" <${process.env.EMAIL_USER}>`,
    to: process.env.ADMIN_EMAIL,
    subject: '⚠️ Low Stock Alert — PizzaHub Inventory',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 700px; margin: 0 auto; background: #1a1a2e; color: #fff; padding: 40px; border-radius: 12px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #ff6b35; font-size: 32px;">🍕 PizzaHub</h1>
          <h2 style="color: #e94560;">⚠️ Low Stock Alert</h2>
        </div>
        <p style="color: #ccc;">The following inventory items have dropped below their threshold levels:</p>
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0; background: #16213e; border-radius: 8px; overflow: hidden;">
          <thead>
            <tr style="background: #e94560;">
              <th style="padding: 12px 16px; text-align: left;">Item</th>
              <th style="padding: 12px 16px; text-align: left;">Category</th>
              <th style="padding: 12px 16px; text-align: left;">Current Stock</th>
              <th style="padding: 12px 16px; text-align: left;">Threshold</th>
            </tr>
          </thead>
          <tbody>${itemsList}</tbody>
        </table>
        <p style="color: #ccc;">Please restock these items as soon as possible to avoid order disruptions.</p>
        <div style="text-align: center; margin: 20px 0;">
          <a href="${process.env.CLIENT_URL}/admin/inventory" 
             style="background: linear-gradient(135deg, #ff6b35, #e94560); color: white; padding: 12px 28px; text-decoration: none; border-radius: 8px; font-weight: bold;">
            📦 Manage Inventory
          </a>
        </div>
        <hr style="border-color: #333; margin: 20px 0;" />
        <p style="color: #888; font-size: 12px; text-align: center;">© 2024 PizzaHub Inventory System</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

const sendOrderConfirmationEmail = async (email, name, order) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: `"🍕 PizzaHub" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: `Order Confirmed #${order._id.toString().slice(-6).toUpperCase()} — PizzaHub`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #1a1a2e; color: #fff; padding: 40px; border-radius: 12px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #ff6b35; font-size: 32px;">🍕 PizzaHub</h1>
          <h2 style="color: #4ade80;">✅ Order Confirmed!</h2>
        </div>
        <p style="color: #ccc;">Hi ${name}, your order has been placed successfully!</p>
        <div style="background: #16213e; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Order ID:</strong> #${order._id.toString().slice(-6).toUpperCase()}</p>
          <p><strong>Total:</strong> ₹${order.totalAmount}</p>
          <p><strong>Status:</strong> <span style="color: #ff6b35;">Order Received</span></p>
        </div>
        <p style="color: #ccc;">You can track your order status in your dashboard.</p>
        <hr style="border-color: #333; margin: 20px 0;" />
        <p style="color: #888; font-size: 12px; text-align: center;">© 2024 PizzaHub. All rights reserved.</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = {
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendLowStockAlert,
  sendOrderConfirmationEmail,
};
