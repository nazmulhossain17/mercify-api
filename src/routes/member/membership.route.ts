import express from "express";
import {
  createMembershipForm,
  getAllMembershipForms,
  getMembershipFormByMember,
} from "../../controller/membership/membership.controller";
import { authenticateWithRefreshToken } from "../../middleware/authenticateWithRefreshToken";

const router = express.Router();

router.post("/create", createMembershipForm);
router.get(
  "/",
  //  authenticateWithRefreshToken,
  getAllMembershipForms
);

router.get("/:memberId", getMembershipFormByMember);

export default router;
