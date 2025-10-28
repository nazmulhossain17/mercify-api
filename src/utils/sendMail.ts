import nodemailer from "nodemailer";
require("dotenv").config();

export const sendPendingAccountMail = async (
  toEmail: string,
  fullName: string
) => {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });

    const mailOptions = {
      from: `"MercyFi" <${process.env.MAIL_USER}>`,
      to: toEmail,
      subject: "Welcome to MercyFi – Activate Your Account",
      html: `
    <div style="font-family: Arial, sans-serif; padding: 20px; line-height: 1.6;">
      <h2 style="color: #4CAF50;">Thank You for Signing Up, ${fullName}!</h2>
      <p>Welcome to <strong>MercyFi</strong>. We're excited to have you on board.</p>
      
      <p>To activate your account and get started, please log in to your dashboard and provide the necessary personal and contact details.</p>

      <p><strong>Next Steps:</strong></p>
      <ul>
        <li>Log in to your account using your registered email and password.</li>
        <li>Complete your profile by entering the required information.</li>
        <li>Once submitted, your account will be reviewed and activated by our team.</li>
      </ul>

      <p>If you have any questions or face issues during the process, feel free to reach out to our support team.</p>

      <p>Thank you once again for choosing MercyFi.</p>

      <p>Best regards,<br/>The MercyFi Team</p>
    </div>
  `,
    };

    await transporter.sendMail(mailOptions);
    console.log("Email sent successfully");
  } catch (error) {
    console.error("Error sending email:", error);
  }
};
