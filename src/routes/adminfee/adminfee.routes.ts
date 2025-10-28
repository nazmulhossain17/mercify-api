import express from "express";
import {
  createAdminFee,
  getAdminFees,
} from "../../controller/adminfee/adminfee.controller";

const router = express.Router();

router.post("/", createAdminFee);
router.get("/", getAdminFees);

export default router;
