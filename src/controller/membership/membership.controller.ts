import { Request, Response } from "express";
import { Types } from "mongoose";
import MembershipForm from "../../model/member/memership-form.model";
import Member from "../../model/member/member.modal";
import Referral from "../../model/referal/referal.modal";

export const createMembershipForm = async (req: Request, res: Response) => {
  try {
    const { memberId, ...formData } = req.body;
    if (!memberId || !Types.ObjectId.isValid(memberId)) {
      return res.status(400).json({ message: "Valid memberId is required" });
    }

    const existingForm = await MembershipForm.findOne({ memberId });
    if (existingForm) {
      return res.status(400).json({
        message: "Membership form already submitted for this member",
      });
    }

    // Fetch the member to get referral information
    const member = await Member.findById(memberId).populate("referalId");
    if (!member) {
      return res.status(404).json({ message: "Member not found" });
    }

    // Check if member has a referral
    if (!member.referalId) {
      return res
        .status(400)
        .json({ message: "Member does not have a referral" });
    }

    // Get referral details
    const referral = await Referral.findById(member.referalId);
    if (!referral) {
      return res.status(404).json({ message: "Referral not found" });
    }

    // Create the membership form with auto-populated referral info
    const newForm = new MembershipForm({
      memberId,
      ...formData,
      referralName: referral.fullName,
      referralEmail: referral.email,
    });

    await newForm.save();

    res.status(201).json({
      message: "Membership form created successfully",
      data: newForm,
    });
  } catch (error) {
    console.error("Error creating membership form:", error);
    res.status(500).json({ message: "Server error creating membership form" });
  }
};
export const getAllMembershipForms = async (_req: Request, res: Response) => {
  try {
    const forms = await MembershipForm.find().populate({
      path: "memberId",
      select: "-password", // exclude password field
    });
    res.status(200).json({ data: forms });
  } catch (error) {
    console.error("Error fetching membership forms:", error);
    res.status(500).json({ message: "Server error fetching membership forms" });
  }
};

// Get form by memberId
export const getMembershipFormByMember = async (
  req: Request,
  res: Response
) => {
  try {
    const { memberId } = req.params;

    if (!Types.ObjectId.isValid(memberId)) {
      return res.status(400).json({ message: "Invalid memberId" });
    }

    const form = await MembershipForm.findOne({ memberId }).populate(
      "memberId"
    );

    if (!form) {
      return res.status(404).json({ message: "Membership form not found" });
    }

    res.status(200).json({ data: form });
  } catch (error) {
    console.error("Error fetching membership form:", error);
    res.status(500).json({ message: "Server error fetching membership form" });
  }
};

// Delete membership form
export const deleteMembershipForm = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid form ID" });
    }

    const deletedForm = await MembershipForm.findByIdAndDelete(id);

    if (!deletedForm) {
      return res.status(404).json({ message: "Form not found" });
    }

    res.status(200).json({ message: "Membership form deleted successfully" });
  } catch (error) {
    console.error("Error deleting membership form:", error);
    res.status(500).json({ message: "Server error deleting membership form" });
  }
};
