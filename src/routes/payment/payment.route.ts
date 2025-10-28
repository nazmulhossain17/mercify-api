import express from "express";
import { createPaymentHandler, getAllPaymentsHandler, getPaymentsByMemberHandler, updatePaymentStatusHandler,  } from "../../controller/payment/payment.controller";

const router = express.Router();

router.post("/pay", createPaymentHandler);
router.get("/", getAllPaymentsHandler);
router.get("/:memberId", getPaymentsByMemberHandler);
router.patch("/status/:paymentId", updatePaymentStatusHandler);

export default router;
