import { Request, Response } from "express";
import Member from "../../model/member/member.modal";
import Saving from "../../model/savings/savings.modal";
import MercifyBalance from "../../model/mercifyBalance/mercifyBalance.modal";
import { sendSavingsConfirmationEmail } from "../../utils/savingsConfirmationMail";

export const createSaving = async (
  req: Request,
  res: Response
): Promise<any> => {
  try {
    const { memberId, savings_amount, transactionId, payment_method } =
      req.body;

    if (!memberId || !savings_amount || !transactionId || !payment_method) {
      return res.status(400).json({
        message:
          "memberId, savings_amount, transactionId, and payment_method are all required.",
      });
    }

    if (typeof payment_method !== "string") {
      return res
        .status(400)
        .json({ message: "payment_method must be a string." });
    }

    // ✅ Check if member exists
    const existingMember = await Member.findById(memberId);
    if (!existingMember) {
      return res.status(404).json({ message: "Member not found." });
    }

    // ✅ Create saving entry
    const newSaving = await Saving.create({
      memberId, // must match schema
      savings_amount,
      transactionId,
      payment_method,
    });

    // ✅ Update latest balance
    const latestBalance = await MercifyBalance.findOne().sort({
      createdAt: -1,
    });

    if (latestBalance) {
      latestBalance.amount += parseFloat(savings_amount);
      await latestBalance.save();
    } else {
      await MercifyBalance.create({ amount: parseFloat(savings_amount) });
    }

    // ✅ Send confirmation email
    await sendSavingsConfirmationEmail(
      existingMember.email,
      existingMember.fullName,
      parseFloat(savings_amount)
    );

    return res.status(201).json({
      message: "Saving entry created successfully.",
      saving: newSaving,
    });
  } catch (error) {
    console.error("Error creating saving:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
};

export const getMemberTotalSavings = async (
  req: Request,
  res: Response
): Promise<any> => {
  try {
    const { memberId } = req.params;

    if (!memberId) {
      return res.status(400).json({
        message: "memberId parameter is required.",
      });
    }

    // ✅ Check if member exists
    const existingMember = await Member.findById(memberId);
    if (!existingMember) {
      return res.status(404).json({
        message: "Member not found.",
      });
    }

    // ✅ Get all COMPLETED savings for the member
    const completedSavings = await Saving.find({
      memberId,
      status: "completed",
    });

    // ✅ Calculate total savings
    const totalSavings = completedSavings.reduce((total, saving) => {
      return total + Number(saving.savings_amount);
    }, 0);

    // ✅ Response
    return res.status(200).json({
      message: "Member completed savings retrieved successfully.",
      memberName: existingMember.fullName,
      totalSavings,
      numberOfTransactions: completedSavings.length,
    });
  } catch (error) {
    console.error("Error retrieving member total savings:", error);
    return res.status(500).json({
      message: "Internal server error.",
    });
  }
};

// For more flexible approach with transaction type
export const updateSavings = async (
  req: Request,
  res: Response
): Promise<any> => {
  try {
    const { memberId } = req.params;
    const { amount, transactionType = "withdrawal" } = req.body; // "deposit" or "withdrawal"

    if (!memberId || amount === undefined) {
      return res.status(400).json({
        message: "memberId and amount are both required.",
      });
    }

    // Verify the member exists
    const member = await Member.findById(memberId);
    if (!member) {
      return res.status(404).json({
        message: "Member not found.",
      });
    }

    // Find the latest savings record for this member
    const latestSaving = await Saving.findOne({ memberId: memberId })
      .sort({ entryDate: -1 })
      .limit(1);

    if (!latestSaving) {
      return res.status(404).json({
        message: "No savings record found for this member.",
      });
    }

    // Store the previous balance before updating
    const previousBalance = latestSaving.savings_amount;

    // ✅ NEW RULE: Withdrawals limited to 60% of current savings
    if (transactionType === "withdrawal") {
      const maxWithdrawal = previousBalance * 0.6;
      if (amount > maxWithdrawal) {
        return res.status(403).json({
          message: `You can withdraw up to 60% of your current balance. Maximum allowed: ${maxWithdrawal}`,
          allowedWithdrawal: maxWithdrawal,
          requestedWithdrawal: amount,
        });
      }
    }


    // Calculate new balance
    let newBalance;
    if (transactionType === "deposit") {
      newBalance = previousBalance + amount;
    } else {
      // withdrawal
      newBalance = previousBalance - amount;

      if (newBalance < 0) {
        return res.status(400).json({
          message: "Insufficient funds.",
        });
      }
    }

    // Update the existing savings record
    latestSaving.savings_amount = newBalance;
    await latestSaving.save();

    return res.status(200).json({
      message: `Savings ${transactionType} successful.`,
      transactionType,
      amount,
      previousBalance,
      newBalance,
      updatedSaving: latestSaving,
    });
  } catch (error) {
    console.error("Error updating saving:", error);
    return res.status(500).json({
      message: "Internal server error.",
    });
  }
};

export const getSavingsByMemberId = async (req: Request, res: Response) => {
  try {
    const { memberId } = req.params;

    if (!memberId) {
      return res.status(400).json({ message: "Member ID is required" });
    }

    // 🔎 Find all savings for this member
    const savings = await Saving.find({ memberId })
      .populate("memberId", "fullName email") // populate with member info if needed
      .sort({ createdAt: -1 }); // latest first

    if (!savings || savings.length === 0) {
      return res
        .status(404)
        .json({ message: "No transactions found for this member" });
    }

    return res.status(200).json({
      message: "Transactions retrieved successfully",
      transactions: savings,
    });
  } catch (error: any) {
    console.error("Error fetching member transactions:", error.message);
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};


export const getAllSavings = async (req: Request, res: Response) => {
  try {
    const savings = await Saving.find()
      .populate("memberId", "fullName email") // ✅ replaces memberId with name + email
      .sort({ entryDate: -1 }) // optional: newest first
      .exec();

    res.status(200).json({ savings });
  } catch (error) {
    console.error("Error fetching savings:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};


export const updateSavingStatus = async (req: Request, res: Response) => {
  try {
    const { status } = req.body;

    // Validate allowed statuses
    const allowedStatuses = ["pending", "completed", "failed"];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const updatedSaving = await Saving.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate("memberId", "fullName email");

    if (!updatedSaving) {
      return res.status(404).json({ message: "Saving not found" });
    }

    res.status(200).json({
      message: `Saving status updated to ${status}`,
      saving: updatedSaving,
    });
  } catch (error: any) {
    console.error("Error updating saving status:", error);
    res.status(500).json({
      message: "Failed to update saving status",
      error: error.message,
    });
  }
};