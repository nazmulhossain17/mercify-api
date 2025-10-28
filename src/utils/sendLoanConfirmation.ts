import nodemailer from "nodemailer";
require("dotenv").config();

export const sendLoanConfirmationEmail = async (
  to: string,
  name: string,
  amount: number
) => {
  const getReturnPeriod = (
    amount: number
  ): { months: number; days: number } => {
    if (amount < 2000) return { months: 6, days: 180 };
    if (amount >= 2000 && amount <= 3999) return { months: 9, days: 270 };
    if (amount >= 4000 && amount <= 5999) return { months: 12, days: 360 };
    if (amount >= 6000 && amount <= 7999) return { months: 15, days: 450 };
    if (amount >= 8000 && amount <= 9999) return { months: 18, days: 540 };
    return { months: 24, days: 720 };
  };

  const { months, days } = getReturnPeriod(amount);

  // Calculate due date
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + days);

  const formattedDueDate = dueDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const transporter = nodemailer.createTransport({
    service: "Gmail",
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
    },
  });

  const mailOptions = {
    from: `"Your App" <${process.env.MAIL_USER}>`,
    to,
    subject: "🎉 Your loan is successfully approved - Thank You!",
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
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h2>🎉 Well Done, ${name}!</h2>
            </div>
            <div class="content">
              <p>Thank you for your Loan Application Request.</p>
              <p>Your loan amount of <span class="highlight">$${amount.toFixed(
                2
              )}</span> has been successfully approved.</p>
              <p>
                You must repay the loan within <span class="highlight">${days} days</span> (approx. ${months} months),
                by <span class="highlight">${formattedDueDate}</span>.
              </p>
              <p>We truly appreciate your dedication to financial responsibility and long-term goals.</p>
            </div>
            <div class="footer">
              <p>&copy; ${new Date().getFullYear()} Mercy Financials. All rights reserved.</p>
              <p>Need help? <a href="mailto:support-mercyfinancials@mail.com" style="color: #ffffff;">Contact Support</a></p>
            </div>
          </div>
        </body>
      </html>
    `,
  };

  await transporter.sendMail(mailOptions);
};
