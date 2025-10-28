import express from "express";
import { getDashboardStats } from "../../controller/dashboardState.controller";

const router = express.Router();

router.get("/", getDashboardStats);

export default router;
