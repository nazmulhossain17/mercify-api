import nodemailer from "nodemailer";
require("dotenv").config();

export const sendAccountActivatedMail = async (email: string, name: string) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
    },
  });

  const mailOptions = {
    from: `"Mercy Financials" <${process.env.MAIL_USER}>`,
    to: email,
    subject: "🎉 Your Mercy Financials Account is Now Active",
    html: `
      <div style="font-family: Arial, sans-serif; background-color: #f8f9fa; padding: 20px; color: #333;">
        <div style="max-width: 600px; margin: auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 6px rgba(0,0,0,0.1);">
          <div style="background-color: #004aad; padding: 16px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 24px;">Mercy Financials</h1>
          </div>
          <div style="padding: 24px; font-size: 16px; line-height: 1.5;">
            <p>Dear <strong>${name}</strong>,</p>
            <p>We are delighted to inform you that your <strong>Mercy Financials</strong> account has been successfully <span style="color: green; font-weight: bold;">activated</span>.</p>
            <p>You can now log in to your account and enjoy full access to our services and tools designed to make your financial journey seamless.</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="https://mercify.com/login" target="_blank" style="background-color: #004aad; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Login to Your Account</a>
            </div>
            <p>If you did not request this account activation or have any concerns, please contact our support team immediately.</p>
            <p>Thank you for choosing <strong>Mercy Financials</strong>. We look forward to supporting you in achieving your financial goals.</p>
            <p>Best regards,<br/>The Mercy Financials Team</p>
          </div>
          <div style="background-color: #f1f1f1; padding: 12px; text-align: center; font-size: 12px; color: #666;">
            &copy; ${new Date().getFullYear()} Mercy Financials. All rights reserved.<br/>
            <a href="https://mercify.com/privacy" style="color: #004aad; text-decoration: none;">Privacy Policy</a> | 
            <a href="https://mercify.com/support" style="color: #004aad; text-decoration: none;">Contact Support</a>
          </div>
        </div>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};
