import { Request, Response } from "express";
import adminfeeModel from "../model/adminfee/adminfee.model";
import donationModel from "../model/donation/donation.model";
import MercifyBalance from "../model/mercifyBalance/mercifyBalance.modal";
import Payment from "../model/payment/payment.model";
import ScheduledPayment from "../model/payment/schedule.model";
import Saving from "../model/savings/savings.modal";

export const getAllTransactions = async (req: Request, res: Response) => {
  try {
    const [adminFees, donations, balances, payments, scheduledPayments, savings] = await Promise.all([
      adminfeeModel.find().populate("memberId", "name email"),
      donationModel.find(),
      MercifyBalance.find(),
      Payment.find().populate("memberId", "name email").populate("applicationId", "loanType"),
      ScheduledPayment.find().populate("memberId", "name email").populate("applicationId", "loanType"),
      Saving.find().populate("memberId", "name email"),
    ]);

    // Combine all data into a single array with a unified structure
    const allTransactions = [
      ...adminFees.map((t) => ({
        type: "Admin Fee",
        amount: t.amount,
        paymentMethod: t.paymentMethod || "-",
        transactionId: t.transactionId || "-",
        member: t.memberId,
        date: t.createdAt,
      })),
      ...donations.map((t) => ({
        type: "Donation",
        amount: t.totalAmount,
        paymentMethod: t.paymentMethod,
        transactionId: t.transactionId,
        donor: `${t.donorFirstName} ${t.donorLastName}`,
        date: t.createdAt,
      })),
      ...balances.map((t) => ({
        type: "Mercify Balance",
        amount: t.amount,
        date: t.createdAt,
      })),
      ...payments.map((t) => ({
        type: "Payment",
        amount: t.amount,
        paymentMethod: t.paymentMethod,
        status: t.status,
        transactionId: t.transactionId || "-",
        member: t.memberId,
        date: t.createdAt,
      })),
      ...scheduledPayments.map((t) => ({
        type: "Scheduled Payment",
        amount: t.amount,
        paymentMethod: t.paymentMethod,
        status: t.status,
        transactionId: "-",
        member: t.memberId,
        date: t.createdAt,
      })),
      ...savings.map((t) => ({
        type: "Saving",
        amount: t.savings_amount,
        paymentMethod: t.payment_method,
        status: t.status,
        transactionId: t.transactionId,
        member: t.memberId,
        date: t.createdAt,
      })),
    ];

    // Sort by latest date
    allTransactions.sort((a, b) => new Date(b.date ?? "").getTime() - new Date(a.date ?? "").getTime());

    res.status(200).json({
      success: true,
      total: allTransactions.length,
      data: allTransactions,
    });
  } catch (error) {
    console.error("Error fetching transactions:", error);
    res.status(500).json({ success: false, message: "Failed to fetch transactions" });
  }
};