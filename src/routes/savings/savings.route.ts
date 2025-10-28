import { Router } from "express";
import {
  createSaving,
  getAllSavings,
  getMemberTotalSavings,
  getSavingsByMemberId,
  updateSavings,
  updateSavingStatus,
} from "../../controller/savings/savings.controller";

const router = Router();

// POST /api/savings
router.post("/create-savings", createSaving);
router.get("/", getAllSavings);
router.get("/total-savings/:memberId", getMemberTotalSavings);
router.put("/savings-withdraw/:memberId", updateSavings);
router.put("/:id", updateSavingStatus);
router.get("/member/:memberId", getSavingsByMemberId);

export default router;
