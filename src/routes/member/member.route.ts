import express from "express";
import {
  activateMember,
  getAllMember,
  getMemberById,
  handleRefreshToken,
  loginMember,
  logoutMember,
  registerMember,
  updateMemberById,
  updateMemberStatus,
} from "../../controller/member/member.controller";

const router = express();

router.post("/register", registerMember);
router.post("/login", loginMember);
router.post("/refresh-token", handleRefreshToken);
router.post("/logout", logoutMember);
router.get(
  "/",
  //  authenticateWithRefreshToken,
  getAllMember
);
router.post(
  "/members/:id/activate",
  // authenticateWithRefreshToken,
  activateMember
);
router.get("/:id", getMemberById);
router.put("/:id", updateMemberById);
router.put("/:id/status", updateMemberStatus);

export default router;
