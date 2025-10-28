import { Request, Response } from "express";
import Referral from "../../model/referal/referal.modal";

export const createReferral = async (req: Request, res: Response) => {
  try {
    const { fullName, email } = req.body;

    if (!fullName || !email) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existing = await Referral.findOne({ email });
    if (existing) {
      return res
        .status(400)
        .json({ message: "Referral with this email already exists" });
    }

    const newReferral = new Referral({ fullName, email });
    await newReferral.save();

    res.status(201).json({
      message: "Referral created successfully",
      referral: newReferral,
    });
  } catch (error) {
    console.error("Error creating referral:", error);
    res.status(500).json({ message: "Server error" });
  }
};
export const getAllReferral = async (req: Request, res: Response) => {
  try {
    const referrals = await Referral.find();
    res.status(200).json(referrals);
  } catch (error) {
    console.error("Error finding referral:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteReferral = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const deletedReferral = await Referral.findByIdAndDelete(id);
    if (!deletedReferral) {
      return res.status(404).json({ message: "Referral not found" });
    }
    res.status(200).json({ message: "Referral deleted successfully" });
  } catch (error) {
    console.error("Error deleting referral:", error);
    res.status(500).json({ message: "Server error" });
  }
};
