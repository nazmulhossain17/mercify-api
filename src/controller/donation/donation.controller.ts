import { Request, Response } from "express";
import donationModel from "../../model/donation/donation.model";

export const createDonation = async (req: Request, res: Response) => {
  try {
    const donation = new donationModel(req.body);
    await donation.save();
    res.status(201).json({ success: true, data: donation });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Get all donations
export const getDonations = async (_req: Request, res: Response) => {
  try {
    const donations = await donationModel.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: donations });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get single donation by ID
export const getDonationById = async (req: Request, res: Response) => {
  try {
    const donation = await donationModel.findById(req.params.id);
    if (!donation) {
      return res
        .status(404)
        .json({ success: false, message: "Donation not found" });
    }
    res.status(200).json({ success: true, data: donation });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete donation
export const deleteDonation = async (req: Request, res: Response) => {
  try {
    const donation = await donationModel.findByIdAndDelete(req.params.id);
    if (!donation) {
      return res
        .status(404)
        .json({ success: false, message: "Donation not found" });
    }
    res
      .status(200)
      .json({ success: true, message: "Donation deleted successfully" });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
