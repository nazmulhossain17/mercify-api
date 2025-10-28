import { Request, Response } from "express";
import ScheduledPayment from "../../model/payment/schedule.model";
import Saving from "../../model/savings/savings.modal";
import Payment from "../../model/payment/payment.model";
import adminfeeModel from "../../model/adminfee/adminfee.model";

// ✅ Create a new scheduled payment
export const createScheduledPayment = async (req: Request, res: Response) => {
  try {
    const { 
      memberId, 
      applicationId, 
      accountName, 
      amount, 
      paymentMethod, 
      scheduleDate, 
      paymentType // ✅ Added paymentType
    } = req.body;
    
    console.log("Request body:", req.body);

    if (!memberId || !accountName || !amount || !paymentMethod || !scheduleDate || !applicationId || !paymentType) {
      return res.status(400).json({ message: "All fields are required." });
    }

    // ✅ Validate paymentType
    const validPaymentTypes = ["loan", "monthly_savings", "admin_fee"];
    if (!validPaymentTypes.includes(paymentType)) {
      return res.status(400).json({ 
        message: "Invalid payment type. Must be one of: loan, monthly_savings, admin_fee" 
      });
    }

    const scheduledPayment = new ScheduledPayment({
      memberId,
      applicationId,
      accountName,
      amount,
      paymentMethod,
      scheduleDate,
      paymentType, // ✅ Added to the model
    });

    await scheduledPayment.save();
    res.status(201).json({
      message: "Scheduled payment created successfully",
      scheduledPayment,
    });
  } catch (error: any) {
    console.error("Error creating scheduled payment:", error);
    res.status(500).json({ message: "Failed to create scheduled payment", error: error.message });
  }
};

// ✅ Get all scheduled payments
export const getAllScheduledPayments = async (_req: Request, res: Response) => {
  try {
    const scheduledPayments = await ScheduledPayment.find()
      .populate("memberId", "fullName email")
      .sort({ scheduleDate: 1 });

    res.status(200).json({ scheduledPayments });
  } catch (error: any) {
    console.error("Error fetching scheduled payments:", error);
    res.status(500).json({ message: "Failed to fetch scheduled payments", error: error.message });
  }
};

export const getScheduledPaymentsByMemberId = async (req: Request, res: Response) => {
  try {
    const { memberId } = req.params;
    const scheduledPayments = await ScheduledPayment.find({ memberId })
      .populate("applicationId", "loanType amount")
      .sort({ scheduleDate: -1 });

    res.status(200).json({ scheduledPayments });
  } catch (error: any) {
    res.status(500).json({ message: "Failed to fetch payments by memberId", error: error.message });
  }
};

// ✅ Get a single scheduled payment by ID
export const getScheduledPaymentById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const scheduledPayment = await ScheduledPayment.findById(id).populate("memberId", "fullName email");

    if (!scheduledPayment) {
      return res.status(404).json({ message: "Scheduled payment not found" });
    }

    res.status(200).json({ scheduledPayment });
  } catch (error: any) {
    res.status(500).json({ message: "Failed to fetch scheduled payment", error: error.message });
  }
};

// ✅ Update scheduled payment status (e.g., mark as completed)
export const updateScheduledPaymentStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, transactionId } = req.body;

    const scheduledPayment = await ScheduledPayment.findById(id);

    if (!scheduledPayment) {
      return res.status(404).json({ message: "Scheduled payment not found" });
    }

    // Update status
    scheduledPayment.status = status;
    scheduledPayment.lastScheduledAt = new Date();
    await scheduledPayment.save();

    // ✅ If approved (completed), auto-create corresponding record
    if (status === "completed") {
      const { paymentType, memberId, amount, paymentMethod, applicationId } =
        scheduledPayment;

      if (paymentType === "loan") {
        // 🔹 Create loan repayment in Payment model

        const newPayment = new Payment({
          memberId,
          applicationId,
          amount,
          paymentDate: new Date(),
          paymentMethod,
          status: "completed",
          transactionId,
        });
        await newPayment.save();
      }

      if (paymentType === "monthly_savings") {
        // 🔹 Create a completed saving record

        const newSaving = new Saving({
          memberId,
          savings_amount: amount,
          payment_method: paymentMethod,
          status: "completed",
          transactionId,
          entryDate: new Date(),
        });
        await newSaving.save();
      }

      if (paymentType === "admin_fee") {
        // 🔹 Create admin fee record

        const newAdminFee = new adminfeeModel({
          memberId,
          amount,
          paymentMethod,
          transactionId,
        });
        await newAdminFee.save();
      }
    }

    res.status(200).json({
      message: "Scheduled payment updated successfully",
      scheduledPayment,
    });
  } catch (error: any) {
    console.error("Error updating scheduled payment:", error);
    res.status(500).json({
      message: "Failed to update scheduled payment",
      error: error.message,
    });
  }
};

// ✅ Delete scheduled payment
export const deleteScheduledPayment = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const scheduledPayment = await ScheduledPayment.findByIdAndDelete(id);

    if (!scheduledPayment) {
      return res.status(404).json({ message: "Scheduled payment not found" });
    }
    res.status(200).json({ message: "Scheduled payment deleted successfully" });
  } catch (error: any) {
    res.status(500).json({ message: "Failed to delete scheduled payment", error: error.message });
  }
};
