import express from "express";
import {
  approveLoanHandler,
  getAllApplicationsHandler,
  getApplicationByIdHandler,
  getCurrentMonthPaymentHandler,
  getLoanStats,
  getTotalMarketLoan,
  getUpdatedLoanBalance,
  loanCreateHandler,
  rejectLoanHandler,
} from "../../controller/loanApplication/loan.controller";

const router = express.Router();

// ✅ Stats and summary routes
router.get("/all-loan-stats", getLoanStats);
router.get("/total-loan-market", getTotalMarketLoan);

// ✅ CRUD routes
router.get("/", getAllApplicationsHandler);       // Get all loan applications
router.post("/", loanCreateHandler);              // Create new loan
router.get("/:id", getApplicationByIdHandler);    // Get single loan by ID
router.get("/monthly-payment/:memberId", getCurrentMonthPaymentHandler)
router.get("/updated-balance/:memberId", getUpdatedLoanBalance)

// ✅ Approval actions
router.put("/approve/:id", approveLoanHandler);
router.put("/reject/:id", rejectLoanHandler);

export default router;
