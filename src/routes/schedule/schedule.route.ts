import express from "express";
import { createScheduledPayment, deleteScheduledPayment, getAllScheduledPayments, getScheduledPaymentById, getScheduledPaymentsByMemberId, updateScheduledPaymentStatus } from "../../controller/schedule/schedule.controller";

const router = express.Router();

// Base: /api/schedule-payment
router.post("/create", createScheduledPayment);
router.get("/", getAllScheduledPayments);
router.get("/:id", getScheduledPaymentById);
router.get("/member/:memberId", getScheduledPaymentsByMemberId);
router.put("/:id", updateScheduledPaymentStatus);
router.delete("/:id", deleteScheduledPayment);

export default router;