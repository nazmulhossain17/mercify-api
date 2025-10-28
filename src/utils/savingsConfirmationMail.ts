import nodemailer from "nodemailer";
require("dotenv").config();

export const sendSavingsConfirmationEmail = async (
  to: string,
  name: string,
  amount: number
) => {
  const transporter = nodemailer.createTransport({
    service: "Gmail", // or use SMTP config
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
    },
  });

  const mailOptions = {
    from: `"Your App" <${process.env.MAIL_USER}>`,
    to,
    subject: "🎉 Your Savings Confirmation - Thank You!",
    html: `
      <html>
        <head>
          <style>
            body {
              margin: 0;
              padding: 0;
              background-color: #f0f2f5;
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            }
            .container {
              max-width: 600px;
              margin: 30px auto;
              background-color: #ffffff;
              border-radius: 12px;
              overflow: hidden;
              box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
            }
            .header {
              background-color: #2c3e50;
              color: #ffffff;
              padding: 24px;
              text-align: center;
            }
            .content {
              padding: 30px 20px;
              color: #333333;
            }
            .content p {
              line-height: 1.6;
              margin-bottom: 16px;
            }
            .highlight {
              font-size: 20px;
              font-weight: bold;
              color: #27ae60;
            }
            
            .footer {
              background-color: #2c3e50;
              color: #cccccc;
              padding: 20px;
              text-align: center;
              font-size: 13px;
            }

            @media only screen and (max-width: 600px) {
              .content {
                padding: 20px 15px;
              }
              .button {
                padding: 10px 16px;
              }
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h2>🎉 Well Done, ${name}!</h2>
            </div>
            <div class="content">
              <p>Thank you for contributing to your savings plan.</p>
              <p>Your recent savings amount of <span class="highlight">$${amount.toFixed(
                2
              )}</span> has been successfully recorded.</p>
              <p>We truly appreciate your dedication to financial responsibility and long-term goals.</p>
              
            </div>
            <div class="footer">
              <p>&copy; ${new Date().getFullYear()} Mercy Financials. All rights reserved.</p>
              <p>Need help? <a href="mailto:mercify@mail.com" style="color: #ffffff;">Contact Support</a></p>
            </div>
          </div>
        </body>
      </html>
    `,
  };

  await transporter.sendMail(mailOptions);
};
