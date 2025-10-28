import { Request, Response } from "express";
import Payment from "../../model/payment/payment.model";
import Member from "../../model/member/member.modal";
import { sendPaymentConfirmationEmail } from "../../utils/sendPaymentSuccess";
import { sendPaymentPendingReminderEmail } from "../../utils/sendPaymentReminder";
import { LoanApplication } from "../../model/loanApplicaition/loan.model";
import mongoose from "mongoose";
import Saving from "../../model/savings/savings.modal";
import adminfeeModel from "../../model/adminfee/adminfee.model";

// export const createPaymentHandler = async (
//   req: Request,
//   res: Response
// ): Promise<void> => {
//   try {
//     const { memberId, applicationId, amount, paymentMethod, transactionId } =
//       req.body;

//     if (!memberId || !applicationId || !amount) {
//       res
//         .status(400)
//         .json({ error: "memberId, applicationId, and amount are required" });
//       return;
//     }

//     // 1. Verify application exists and belongs to the member
//     const app = await LoanApplication.findOne({ _id: applicationId, memberId });
//     if (!app) {
//       res.status(404).json({
//         success: false,
//         message: "Application not found or does not belong to the member.",
//       });
//       return;
//     }

//     // 2. Fetch any existing payment for this member and application
//     let existingPayment = await Payment.findOne({ memberId, applicationId });
    
//     let updatedPayment;
//     if (existingPayment) {
//       // Update existing payment
//       existingPayment.amount += Number(amount);
//       existingPayment.paymentDate = new Date();
//       if (transactionId) existingPayment.transactionId = transactionId;

//       updatedPayment = await existingPayment.save();
//     } else {
//       // Create new payment
//       updatedPayment = await Payment.create({
//         memberId,
//         applicationId,
//         amount: Number(amount),
//         paymentMethod: paymentMethod || "manual",
//         status: "pending",
//         transactionId: transactionId || null,
//       });
//     }

//     // 3. Fetch member
//     const member = await Member.findById(memberId);
//     if (member) {
//       const totalPaid = updatedPayment.amount;
//       const requiredAmount = app.amountRequested;

//       if (totalPaid >= requiredAmount) {
//         await sendPaymentConfirmationEmail(
//           member.email,
//           member.fullName,
//           totalPaid
//         );
//       } else {
//         const remaining = requiredAmount - totalPaid;
//         await sendPaymentPendingReminderEmail(
//           member.email,
//           member.fullName,
//           totalPaid,
//           remaining
//         );
//       }
//     }

//     res.status(200).json({
//       success: true,
//       message: existingPayment
//         ? "Payment updated successfully"
//         : "Payment created successfully",
//       payment: updatedPayment,
//     });
//   } catch (error: any) {
//     console.error("Payment creation error:", error);
//     res.status(500).json({
//       success: false,
//       error: error.message || "Failed to handle payment",
//     });
//   }
// };


export const createPaymentHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      memberId,
      applicationId,
      amount,
      paymentMethod,
      transactionId,
      paymentType,
      isSchedule,
    } = req.body;

    // ✅ Validation
    if (!memberId || !amount || !paymentType) {
      res.status(400).json({
        error: "memberId, amount, and paymentType are required",
      });
      return;
    }

    // ✅ Only loan payments need an applicationId
    if (paymentType === "loan" && !applicationId) {
      res.status(400).json({
        success: false,
        message: "applicationId is required for loan payments.",
      });
      return;
    }

    // ✅ Validate payment type
    if (!["loan", "monthly_savings", "admin_fee"].includes(paymentType)) {
      res.status(400).json({ error: "Invalid paymentType" });
      return;
    }

    // ✅ Create the base payment record
    const newPayment = await Payment.create({
      memberId,
      applicationId: paymentType === "loan" ? applicationId : undefined,
      amount: Number(amount),
      paymentMethod: paymentMethod || "manual",
      status: "pending",
      transactionId: transactionId || null,
      paymentType,
      isSchedule: isSchedule || false,
    });

    // 🔹 Process based on paymentType
    if (paymentType === "loan") {
      const app = await LoanApplication.findOne({ _id: applicationId, memberId });
      if (!app) {
        res.status(404).json({
          success: false,
          message: "Loan application not found or does not belong to the member.",
        });
        return;
      }

      // Check existing payments for this loan
      let existingPayment = await Payment.findOne({ memberId, applicationId });
      let updatedPayment;

      if (existingPayment) {
        existingPayment.amount += Number(amount);
        existingPayment.paymentDate = new Date();
        if (transactionId) existingPayment.transactionId = transactionId;
        updatedPayment = await existingPayment.save();
      } else {
        updatedPayment = newPayment;
      }

      // 📧 Send email notifications
      const member = await Member.findById(memberId);
      if (member) {
        const totalPaid = updatedPayment.amount;
        const requiredAmount = app.amountRequested;

        if (totalPaid >= requiredAmount) {
          await sendPaymentConfirmationEmail(member.email, member.fullName, totalPaid);
        } else {
          const remaining = requiredAmount - totalPaid;
          await sendPaymentPendingReminderEmail(
            member.email,
            member.fullName,
            totalPaid,
            remaining
          );
        }
      }

      res.status(200).json({
        success: true,
        message: "Loan payment processed successfully.",
        payment: updatedPayment,
      });
      return; // Add return here
    }

    // 💰 Monthly Savings
    else if (paymentType === "monthly_savings") {
      const saving = await Saving.create({
        memberId,
        savings_amount: Number(amount),
        transactionId: transactionId || null,
        status: "pending",
        payment_method: paymentMethod || "manual",
      });

      res.status(200).json({
        success: true,
        message: "Monthly savings payment recorded successfully.",
        payment: newPayment,
        saving,
      });
      return; // Add return here
    }

    // 💼 Admin Fee
    else if (paymentType === "admin_fee") {
      const adminFee = await adminfeeModel.create({
        memberId,
        amount: Number(amount),
        paymentMethod: paymentMethod || "manual",
        transactionId: transactionId || null,
      });

      res.status(200).json({
        success: true,
        message: "Admin fee payment recorded successfully.",
        payment: newPayment,
        adminFee,
      });
      return; // Add return here
    }
  } catch (error: any) {
    console.error("Payment creation error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to handle payment",
    });
  }
};
export const getPaymentsByMemberHandler = async (req: Request, res: Response) => {
  try {
    const { memberId } = req.params;
    const payments = await Payment.find({ memberId });
    res.status(200).json({ success: true, payments });
  } catch (error: any) {
    console.error("Error fetching payments:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};


export const getAllPaymentsHandler = async (req: Request, res: Response) => {
  try {
    // Populate member info
    const payments = await Payment.find().populate({
      path: "memberId", // assumes memberId is a reference to Member model
      select: "fullName email", // only select these fields
    });

    res.status(200).json({ success: true, payments });
  } catch (error: any) {
    console.error("Error fetching payments:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};



export const updatePaymentStatusHandler = async (
  req: Request,
  res: Response
) => {
  try {
    const { paymentId } = req.params;
    const { status } = req.body;

    // ✅ Validate input
    if (!paymentId || !["completed", "failed"].includes(status)) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid input. Provide a valid paymentId and status ('completed' or 'failed').",
      });
    }

    // ✅ Find the payment by ID
    const payment = await Payment.findById(paymentId);
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found.",
      });
    }

    // ✅ Update payment status
    payment.status = status as "completed" | "failed";
    await payment.save();

    // ✅ Update related loan application status if it exists
    const loanApp = await LoanApplication.findById(payment.applicationId);
    if (loanApp) {
      loanApp.status = status === "completed" ? "approved" : "rejected";
      await loanApp.save();
    }

    // ✅ Respond with updated data
    res.status(200).json({
      success: true,
      message: `Payment status updated to '${status}'.`,
      payment,
      updatedLoanStatus: loanApp?.status,
    });
  } catch (error: any) {
    console.error("Error updating payment status:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update payment status.",
      error: error.message,
    });
  }
};