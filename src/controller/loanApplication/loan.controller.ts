import { Request, Response } from "express";
import mongoose from "mongoose";
import Saving from "../../model/savings/savings.modal";
import Member from "../../model/member/member.modal";
import { sendLoanConfirmationEmail } from "../../utils/sendLoanConfirmation";
import Payment from "../../model/payment/payment.model";
import { LoanApplication } from "../../model/loanApplicaition/loan.model";
import MercifyBalance from "../../model/mercifyBalance/mercifyBalance.modal";
import ScheduledPayment from "../../model/payment/schedule.model";


export const loanCreateHandler = async (
  req: Request,
  res: Response
): Promise<Response | void> => {
  try {
    const { memberId, amountRequested, purpose } = req.body;

    if (!memberId || !amountRequested || !purpose) {
      return res
        .status(400)
        .json({ error: "memberId, amountRequested, and purpose are required" });
    }

    const memberObjectId = new mongoose.Types.ObjectId(memberId);
    const requestedAmount = parseFloat(amountRequested);

    // Step 1: Get member savings
    console.log("Looking for savings with memberId:", memberObjectId);
    const userSavings = await Saving.findOne({ memberId: memberObjectId });
    console.log("Found savings:", userSavings);

    if (!userSavings) {
      return res.status(403).json({
        success: false,
        message: "You must have an active savings account to apply for a loan.",
      });
    }

    const savingsBalance = userSavings.savings_amount;

    // Step 2: Get member profile
    const userProfile = await Member.findById(memberObjectId);
    if (!userProfile || !userProfile.createdAt) {
      return res.status(400).json({
        success: false,
        message: "Member registration date not found.",
      });
    }

    const membershipStartDate = new Date(userProfile.createdAt);
    const currentDate = new Date();

    if (membershipStartDate > currentDate) {
      return res.status(400).json({
        success: false,
        message: "Invalid registration date. Please contact support.",
      });
    }

    // Step 3: Check if returning applicant
    const latestApplication = await LoanApplication.findOne({
      memberId: memberObjectId,
    }).sort({ applicationDate: -1 });

    const isReturning = !!latestApplication;

    if (isReturning && latestApplication) {
      const payment = await Payment.findOne({
        applicationId: latestApplication._id,
      });

      if (!payment || payment.status !== "completed") {
        return res.status(403).json({
          success: false,
          message:
            "Please repay all outstanding payments before creating a new application.",
        });
      }

      if (payment.amount < latestApplication.amountRequested) {
        return res.status(403).json({
          success: false,
          message: `You must pay the full amount of ${latestApplication.amountRequested} for your last application.`,
        });
      }
    }

    // Step 4: Calculate max eligibility


    if (requestedAmount) {
      return res.status(403).json({
        success: false,
        message: `Based on your savings and membership, you can only apply for up to.`,
      });
    }

    // ✅ Step 4.5: Check Mercify Balance 60% rule
      const mercify = await MercifyBalance.findOne().sort({ createdAt: -1 });
      if (!mercify) {
        return res.status(400).json({
          success: false,
          message: "Mercify balance not found. Please contact admin.",
        });
      }


    // Step 5: Instead of uploading, store string
    const fileLink = "string";

    // Step 6: Create new application 
    const newApplication = new LoanApplication({
      memberId: memberObjectId,
      amountRequested: requestedAmount,
      documentUrl: fileLink,
      status: "pending",
      purpose,
    });
    await newApplication.save();

    const repaymentDeadline = new Date(currentDate);
    repaymentDeadline.setDate(repaymentDeadline.getDate() + 30);

    try {
      await sendLoanConfirmationEmail(
        userProfile.email,
        userProfile.fullName,
        requestedAmount
      );
    } catch (emailError) {
      console.error("Email sending failed:", emailError);
    }

    return res.status(200).json({
      success: true,
      message: "Loan application uploaded successfully and under review",
      fileLink,
      application: newApplication,
      repaymentDeadline: repaymentDeadline.toISOString().split("T")[0], // YYYY-MM-DD format
      note: `You must repay within ${repaymentDeadline.toDateString()}.`,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: error.message || "Something went wrong while creating application",
    });
  }
};

export const getAllApplicationsHandler = async (
  req: Request,
  res: Response
): Promise<any> => {
  try {
    const allApplications = await LoanApplication.find()
      .populate("memberId", "fullName email")
      .sort({ applicationDate: -1 });

    // Add repaymentDeadline and note for each
    const enhancedApplications = allApplications.map((app: any) => {
      const appDate = new Date(app.applicationDate);
      const repaymentDeadline = new Date(appDate);
      repaymentDeadline.setDate(appDate.getDate() + 30);

      return {
        ...app.toObject(),
        repaymentDeadline: repaymentDeadline.toISOString().split("T")[0],
        note: `Please repay within 30 days (by ${repaymentDeadline.toDateString()}).`,
      };
    });

    return res.status(200).json({
      success: true,
      applications: enhancedApplications,
    });
  } catch (error: any) {
    console.error("Error fetching applications:", error);
    return res.status(500).json({
      success: false,
      message:
        error.message || "Something went wrong while fetching applications.",
    });
  }
};

export const getApplicationByIdHandler = async (
  req: Request,
  res: Response
): Promise<any> => {
  try {
    const { id } = req.params;

    const application = await LoanApplication.findById(id).populate(
      "memberId",
      "fullName email"
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    const appDate = new Date(application.applicationDate);
    const repaymentDeadline = new Date(appDate);
    repaymentDeadline.setDate(appDate.getDate() + 30);

    const enhancedApplication = {
      ...application.toObject(),
      repaymentDeadline: repaymentDeadline.toISOString().split("T")[0],
      note: `You must repay within 30 days (by ${repaymentDeadline.toDateString()}).`,
    };

    return res.status(200).json({
      success: true,
      application: enhancedApplication,
    });
  } catch (error: any) {
    console.error("Error fetching application by ID:", error);
    return res.status(500).json({
      success: false,
      message:
        error.message || "Something went wrong while fetching the application.",
    });
  }
};

export const approveLoanHandler = async (
  req: Request,
  res: Response
): Promise<any> => {
  try {
    const { id } = req.params;

    const application = await LoanApplication.findById(id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    if (application.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending applications can be approved.",
      });
    }

    application.status = "approved";
    application.decisionDate = new Date();
    await application.save();

    return res.status(200).json({
      success: true,
      message: "Loan application approved successfully.",
      application,
    });
  } catch (error: any) {
    console.error("Error approving application:", error);
    return res.status(500).json({
      success: false,
      message:
        error.message || "Something went wrong while approving application.",
    });
  }
};

export const rejectLoanHandler = async (
  req: Request,
  res: Response
): Promise<any> => {
  try {
    const { id } = req.params;

    const application = await LoanApplication.findById(id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    if (application.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending applications can be rejected.",
      });
    }

    application.status = "rejected";
    application.decisionDate = new Date();
    await application.save();

    return res.status(200).json({
      success: true,
      message: "Loan application rejected successfully.",
      application,
    });
  } catch (error: any) {
    console.error("Error rejecting application:", error);
    return res.status(500).json({
      success: false,
      message:
        error.message || "Something went wrong while rejecting application.",
    });
  }
};

export const getLoanStats = async (req: Request, res: Response) => {
  try {
    const totalLoans = await LoanApplication.countDocuments();
    const pendingLoans = await LoanApplication.countDocuments({
      status: "pending",
    });
    const rejectedLoans = await LoanApplication.countDocuments({
      status: "rejected",
    });
    const approvedLoans = await LoanApplication.countDocuments({
      status: "approved",
    });

    const activeLoans = pendingLoans + approvedLoans; // total active
    const inactiveLoans = rejectedLoans;

    // Running loans = all approved loans, populated with full Member details
    const runningLoans = await LoanApplication.find({
      status: { $in: ["approved", "pending"] }, // include both
    })
      .populate({
        path: "memberId",
        model: "Member",
        select: "-password -__v", // exclude sensitive fields
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Loan statistics retrieved successfully",
      stats: {
        totalLoans,
        activeLoans,
        pendingLoans,
        rejectedLoans,
        inactiveLoans,
        runningLoansCount: runningLoans.length,
      },
      runningLoans, // now includes full member details
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Error fetching loan stats",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

// GET /api/loan-applications?memberId={userId}
export const getAllApplicationzandler = async (
  req: Request,
  res: Response
): Promise<any> => {
  try {
    const { memberId } = req.query; // <-- get memberId from query

    let filter = {};
    if (memberId) {
      filter = { memberId }; // filter by memberId if provided
    }

    const allApplications = await LoanApplication.find(filter)
      .populate("memberId", "fullName email")
      .sort({ applicationDate: -1 });

    return res.status(200).json({
      success: true,
      applications: allApplications,
    });
  } catch (error: any) {
    console.error("Error fetching applications:", error);
    return res.status(500).json({
      success: false,
      message:
        error.message || "Something went wrong while fetching applications.",
    });
  }
};



export const getTotalMarketLoan = async (req: Request, res: Response): Promise<any> => {
  try {
    // Aggregate to calculate total of all applications
    const result = await LoanApplication.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: "$amountRequested" },
        },
      },
    ]);

    const total = result.length > 0 ? result[0].total : 0;

    return res.status(200).json({ total });
  } catch (error: any) {
    console.error("Error calculating total market loan:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong while calculating total market loan.",
    });
  }
};

export const getCurrentMonthPaymentHandler = async (
  req: Request,
  res: Response
): Promise<any> => {
  try {
    const { memberId } = req.params;

    if (!memberId) {
      return res.status(400).json({
        success: false,
        message: "Member ID is required.",
      });
    }

    // 🔍 Find the latest approved loan for this member
    const loan = await LoanApplication.findOne({
      memberId,
      status: "approved",
    }).sort({ decisionDate: -1 });

    if (!loan) {
      return res.status(404).json({
        success: false,
        message: "No approved loan found for this member.",
      });
    }

    // ✅ Ensure we have an approval date
    const approvalDate: Date = loan.decisionDate ?? loan.createdAt ?? new Date();

    if (!approvalDate) {
      return res.status(400).json({
        success: false,
        message: "Approval date not available for this loan.",
      });
    }

    // Loan details
    const amount = loan.amountRequested;
    const months = 6; // assuming fixed 6 months repayment period
    const monthlyPayment = amount / months;

    // 🧮 Calculate how many months have passed since approval
    const now = new Date();
    const diffMonths =
      (now.getFullYear() - approvalDate.getFullYear()) * 12 +
      (now.getMonth() - approvalDate.getMonth());

    // 🟢 Loan fully repaid
    if (diffMonths >= months) {
      return res.status(200).json({
        success: true,
        message: "Your loan is fully repaid. No payment due this month.",
        details: {
          totalLoan: amount,
          repaymentMonths: months,
          monthlyPayment: monthlyPayment.toFixed(2),
          monthsPassed: diffMonths,
          monthsRemaining: 0,
        },
      });
    }

    // 🔢 Calculate remaining months and next due date
    const monthsRemaining = months - diffMonths;
    const nextDueDate = new Date(approvalDate);
    nextDueDate.setMonth(approvalDate.getMonth() + diffMonths + 1);

    // 🧾 Response
    return res.status(200).json({
      success: true,
      message: `You must pay $${monthlyPayment.toFixed(
        2
      )} this month. ${monthsRemaining} months remaining.`,
      details: {
        totalLoan: amount,
        repaymentMonths: months,
        monthlyPayment: monthlyPayment.toFixed(2),
        monthsPassed: diffMonths,
        monthsRemaining,
        nextDueDate: nextDueDate.toISOString().split("T")[0],
      },
    });
  } catch (error: any) {
    console.error("Error calculating current month payment:", error);
    return res.status(500).json({
      success: false,
      message:
        error.message ||
        "Something went wrong while calculating the current month's payment.",
    });
  }
};


export const getUpdatedLoanBalance = async (req: Request, res: Response) => {
  try {
    const { memberId } = req.params;

    if (!memberId) {
      return res.status(400).json({ message: "memberId is required" });
    }

    // 1️⃣ Total approved applications
    const approvedApps = await LoanApplication.find({
      memberId,
      status: "approved",
    });

    // 2️⃣ Total rejected applications
    const rejectedApps = await LoanApplication.find({
      memberId,
      status: "rejected",
    });

    // 3️⃣ Calculate total amounts
    const approvedBalance = approvedApps.reduce(
      (sum: number, app: any) => sum + (app.amountRequested || 0),
      0
    );
    const rejectedBalance = rejectedApps.reduce(
      (sum: number, app: any) => sum + (app.amountRequested || 0),
      0
    );

    // Optionally: find latest payment info (if you want to keep it “updated”)
    const latestPayment = await Payment.findOne({ memberId })
      .sort({ updatedAt: -1 })
      .lean();

    const latestScheduled = await ScheduledPayment.findOne({ memberId })
      .sort({ updatedAt: -1 })
      .lean();

    return res.status(200).json({
      memberId,
      approvedBalance,
      rejectedBalance,
      latestTransaction: {
        payment: latestPayment || null,
        scheduled: latestScheduled || null,
      },
    });
  } catch (error) {
    console.error("Error fetching loan balances:", error);
    res.status(500).json({ message: "Server error", error });
  }
};