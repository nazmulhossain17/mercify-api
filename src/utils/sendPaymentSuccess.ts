import nodemailer from "nodemailer";
require("dotenv").config();

export const sendPaymentConfirmationEmail = async (
  to: string,
  name: string,
  amount: number
) => {
  const transporter = nodemailer.createTransport({
    service: "Gmail",
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
    },
  });

  const mailOptions = {
    from: `"Karz-e-Hasana" <${process.env.MAIL_USER}>`,
    to,
    subject: "🎉 Payment Successful – Thank You for Your Contribution!",
    html: `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Payment Confirmation</title>
        <style>
          @media only screen and (max-width: 600px) {
            .container {
              width: 100% !important;
              padding: 15px !important;
            }
            .content {
              padding: 20px !important;
            }
          }
        </style>
      </head>
      <body style="margin: 0; padding: 0; background-color: #f0f2f5; font-family: Arial, sans-serif;">
        <table cellpadding="0" cellspacing="0" width="100%">
          <tr>
            <td align="center">
              <table class="container" width="600" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 30px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 10px rgba(0,0,0,0.1);">
                <tr>
                  <td class="header" style="background-color: #2c3e50; color: #ffffff; padding: 24px; text-align: center;">
                    <h2 style="margin: 0;">✅ Payment Successful, ${name}!</h2>
                  </td>
                </tr>
                <tr>
                  <td class="content" style="padding: 30px 25px; color: #333333;">
                    <p style="margin-bottom: 16px;">We’re happy to confirm that your payment of <strong style="color: #27ae60;">$${amount.toFixed(
                      2
                    )}</strong> has been successfully processed.</p>
                    <p style="margin-bottom: 16px;">Your generous contribution is deeply appreciated and plays a vital role in supporting our community mission.</p>
                    <p style="margin-bottom: 16px;">We’re honored to have you as part of the Karz-e-Hasana family. Together, we are making a positive impact.</p>
                    <p style="margin-bottom: 0;">If you have any questions, don’t hesitate to reach out to our support team.</p>
                  </td>
                </tr>
                <tr>
                  <td class="footer" style="background-color: #2c3e50; color: #cccccc; padding: 20px; text-align: center; font-size: 13px;">
                    <p style="margin: 0;">&copy; ${new Date().getFullYear()} Mercy Financials. All rights reserved.</p>
                    <p style="margin: 5px 0;">Need help? <a href="mailto:support-mercify@mail.com" style="color: #ffffff; text-decoration: underline;">Contact Support</a></p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
  };
  await transporter.sendMail(mailOptions);
};
