import { Request, Response } from "express";
import Member from "../model/member/member.modal";
import MercifyBalance from "../model/mercifyBalance/mercifyBalance.modal";
import MembershipForm from "../model/member/memership-form.model";
import donationModel from "../model/donation/donation.model";
import { LoanApplication } from "../model/loanApplicaition/loan.model";
import adminfeeModel from "../model/adminfee/adminfee.model";

export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    // 1. Total Users
    const totalUsers = await Member.countDocuments();

    // 2. Active Loans (approved applications)
    const activeLoans = await LoanApplication.countDocuments({
      status: "pending",
    });

    // 3. Total Mercify Balance (sum of all amounts)
    const mercifyBalanceResult = await MercifyBalance.aggregate([
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);
    const totalMercifyBalance = mercifyBalanceResult[0]?.total || 0;

    // 4. Pending Applications (status = pending in membership form)
    const pendingApplications = await MembershipForm.countDocuments();

    // 5. Total Donations
    const donationResult = await donationModel.aggregate([
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]);
    const totalDonations = donationResult[0]?.total || 0;

    // 6. Total Admin Fee
    const adminFeeResult = await adminfeeModel.aggregate([
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);
    const adminFee = adminFeeResult[0]?.total || 0;

    // 7. Total Loan (sum of all approved loan amounts)
    const loanResult = await LoanApplication.aggregate([
      { $match: { status: "approved" } },
      { $group: { _id: null, total: { $sum: "$amountRequested" } } },
    ]);
    const totalLoan = loanResult[0]?.total || 0;

    res.json({
      totalUsers,
      activeLoans,
      totalMercifyBalance,
      pendingApplications,
      totalDonations,
      adminFee,
      totalLoan,
    });
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    res.status(500).json({ message: "Server error", error });
  }
};
