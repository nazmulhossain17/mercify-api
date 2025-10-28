import express from "express";
import {
  createDonation,
  deleteDonation,
  getDonationById,
  getDonations,
} from "../../controller/donation/donation.controller";

const router = express.Router();

router.post("/create", createDonation);
router.get("/", getDonations); // GET /api/donations
router.get("/:id", getDonationById); // GET /api/donations/:id
router.delete("/:id", deleteDonation); // DELETE /api/donations/:id

export default router;
