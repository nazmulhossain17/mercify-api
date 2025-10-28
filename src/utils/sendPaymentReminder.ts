import nodemailer from "nodemailer";
require("dotenv").config();

export const sendPaymentPendingReminderEmail = async (
  to: string,
  name: string,
  paidAmount: number,
  remainingAmount: number
) => {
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
    subject: "💰 Partial Payment Received – Remaining Balance Required",
    html: `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        @media only screen and (max-width: 600px) {
          .container {
            width: 100% !important;
            padding: 10px !important;
          }
        }
      </style>
    </head>
    <body style="margin: 0; padding: 0; font-family: Arial, sans-serif;">
      <table cellpadding="0" cellspacing="0" width="100%">
        <tr>
          <td>
            <table class="container" align="center" cellpadding="0" cellspacing="0" width="600" style="border-collapse: collapse; border: 1px solid #ddd; padding: 20px;">
              <tr>
                <td style="padding: 20px; background-color: #f7f7f7; text-align: center;">
                  <h2 style="margin: 0; color: #333;">Payment Reminder</h2>
                </td>
              </tr>
              <tr>
                <td style="padding: 20px;">
                  <p style="margin: 0 0 10px;">Dear <strong>${name}</strong>,</p>
                  <p style="margin: 0 0 10px;">We have received a partial payment of <strong>$${paidAmount.toFixed(
                    2
                  )}</strong>.</p>
                  <p style="margin: 0 0 10px;">Your total requested amount is <strong>$${(
                    paidAmount + remainingAmount
                  ).toFixed(2)}</strong>.</p>
                  <p style="margin: 0 0 10px;">Please pay the remaining <strong>$${remainingAmount.toFixed(
                    2
                  )}</strong> to complete your payment.</p>
                  <p style="margin: 0;">Thank you for your cooperation.</p>
                </td>
              </tr>
              <tr>
                <td style="padding: 20px; text-align: center; background-color: #f7f7f7;">
                  <p style="font-size: 12px; color: #777;">&copy; ${new Date().getFullYear()} Your App. All rights reserved.</p>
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
