import express from "express";
import {
  createReferral,
  deleteReferral,
  getAllReferral,
} from "../../controller/referal/referal.controller";

const router = express.Router();

router.get("/", getAllReferral);
router.post("/create", createReferral);
router.delete("/:id", deleteReferral);

export default router;
