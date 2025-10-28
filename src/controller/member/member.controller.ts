import { Request, Response } from "express";
import Member from "../../model/member/member.modal";
import bcrypt from "bcrypt";
import Referral from "../../model/referal/referal.modal";
import { sendPendingAccountMail } from "../../utils/sendMail";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../../utils/jwt";
import MembershipForm from "../../model/member/memership-form.model";
import mongoose from "mongoose";
import { sendAccountActivatedMail } from "../../utils/sendActivitionMail";
import { LoanApplication } from "../../model/loanApplicaition/loan.model";

const registerMember = async (req: Request, res: Response) => {
  try {
    const {
      fullName,
      email,
      password,
      drivingLicense,
      phoneNumber,
      referralFullName,
      referralEmail,
    } = req.body;

    // 1. Validate referral info
    if (!referralFullName || !referralEmail) {
      return res
        .status(400)
        .json({ message: "Referral name and email are required" });
    }

    // 2. Check if member email already exists
    const existing = await Member.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "Email already registered" });
    }

    // 3. Verify referral exists
    const referral = await Referral.findOne({
      fullName: referralFullName,
      email: referralEmail,
    });

    if (!referral) {
      return res.status(404).json({
        message:
          "Referral not found. You must be referred by a registered referrer.",
      });
    }

    // 4. Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 5. Create new member
    const newMember = new Member({
      fullName,
      email,
      password: hashedPassword,
      drivingLicense,
      phoneNumber,
      referalId: referral._id,
    });

    await newMember.save();
    await sendPendingAccountMail(email, fullName);

    res.status(201).json({
      message: "Member registered successfully",
      user: {
        id: newMember._id,
        fullName: newMember.fullName,
        email: newMember.email,
        referalId: newMember.referalId,
      },
    });
  } catch (error) {
    console.error("Registration Error:", error);
    res.status(500).json({ message: "Server error during registration" });
  }
};

const loginMember = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const member = await Member.findOne({ email });
    if (!member) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isPasswordValid = await bcrypt.compare(password, member.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const payload = { id: member._id, email: member.email, role: member.role };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    // ✅ Find loan application (if any)
    const loanApplication = await LoanApplication.findOne({
      memberId: member._id,
    }).select("_id");

    // Store refresh token in httpOnly cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.status(200).json({
      message: "Login successful",
      accessToken,
      user: {
        id: member._id,
        fullName: member.fullName,
        email: member.email,
        role: member.role,
        status: member.status,
        active: member.active,
        drivingLicense: member.drivingLicense,
        phoneNumber: member.phoneNumber,
        referalId: member.referalId,
        createdAt: member.createdAt,
        ...(loanApplication && { applicationId: loanApplication._id }), // ✅ only adds if exists
      },
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ message: "Server error during login" });
  }
};

const handleRefreshToken = async (req: Request, res: Response) => {
  try {
    const tokenFromCookie = req.cookies.refreshToken;
    if (!tokenFromCookie) {
      return res.status(401).json({ message: "No refresh token provided" });
    }

    let decoded: any;
    try {
      decoded = verifyRefreshToken(tokenFromCookie);
    } catch (err) {
      return res.status(403).json({ message: "Invalid refresh token" });
    }

    const member = await Member.findById(decoded.id);
    if (!member) {
      return res.status(404).json({ message: "User not found" });
    }

    const payload = { id: member._id, email: member.email, role: member.role };
    const newAccessToken = generateAccessToken(payload);

    res.json({ accessToken: newAccessToken });
  } catch (error) {
    console.error("Refresh Token Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const logoutMember = async (req: Request, res: Response) => {
  try {
    console.log("🚪 Logout request received");

    // Get the refresh token from cookies to log which user is logging out
    const tokenFromCookie = req.cookies.refreshToken;

    if (tokenFromCookie) {
      try {
        const decoded = verifyRefreshToken(tokenFromCookie);
        console.log("🚪 Logging out user:", decoded);
      } catch (err) {
        console.log(
          "⚠️ Invalid refresh token during logout, proceeding anyway"
        );
      }
    }

    // Clear the refresh token cookie
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/", // Make sure to specify the same path used when setting the cookie
    });

    console.log("✅ Logout successful - refresh token cleared");

    res.status(200).json({
      message: "Logout successful",
    });
  } catch (error) {
    console.error("💥 Logout Error:", error);
    res.status(500).json({ message: "Server error during logout" });
  }
};

const getAllMember = async (req: Request, res: Response) => {
  try {
    // Fetch members without password
    const members = await Member.find().select("-password");
    if (!members || members.length === 0) {
      return res.status(404).json({ message: "No members found" });
    }

    // Fetch membership forms
    const memberships = await MembershipForm.find();

    // Merge membership data into each member
    const membersWithMembership = members.map((member) => {
      const membershipData = memberships.find(
        (m) => m.memberId?.toString() === member._id.toString()
      );
      return {
        ...member.toObject(),
        membership: membershipData || null, // attach membership data
      };
    });

    res.status(200).json(membersWithMembership);
  } catch (error) {
    console.error("Fetch Members Error:", error);
    res.status(500).json({ message: "Server error while fetching members" });
  }
};

const getMemberById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Find member
    const member = await Member.findById(id).select("-password");
    if (!member) {
      return res.status(404).json({ message: "Member not found" });
    }

    // Find membership form linked to this member
    const membershipForm = await MembershipForm.findOne({ memberId: id });

    res.status(200).json({
      member,
      membershipForm,
    });
  } catch (error) {
    console.error("Get Member Error:", error);
    res.status(500).json({ message: "Server error while fetching member" });
  }
};

const activateMember = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid member ID" });
    }

    // Find and update member
    const updatedMember = await Member.findByIdAndUpdate(
      id,
      { active: true },
      { new: true }
    );

    if (!updatedMember) {
      return res.status(404).json({ message: "Member not found" });
    }

    // Send activation email (optional)
    await sendAccountActivatedMail(updatedMember.email, updatedMember.fullName);

    res.status(200).json({
      message: "Member activated successfully",
      member: {
        id: updatedMember._id,
        fullName: updatedMember.fullName,
        email: updatedMember.email,
        active: updatedMember.active,
      },
    });
  } catch (error) {
    console.error("Activate Member Error:", error);
    res.status(500).json({ message: "Server error while activating member" });
  }
};

const updateMemberById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { memberData = {}, membershipFormData = {} } = req.body; // Expect client to send { memberData: {...}, membershipFormData: {...} }

    // Update Member (excluding password unless you explicitly want it updatable)
    const member = await Member.findByIdAndUpdate(
      id,
      { $set: memberData },
      { new: true, runValidators: true, select: "-password" }
    );

    if (!member) {
      return res.status(404).json({ message: "Member not found" });
    }

    // Update or create MembershipForm
    let membershipForm = await MembershipForm.findOneAndUpdate(
      { memberId: id },
      { $set: membershipFormData },
      { new: true, runValidators: true }
    );

    if (!membershipForm && Object.keys(membershipFormData).length > 0) {
      membershipForm = await MembershipForm.create({
        memberId: id,
        ...membershipFormData,
      });
    }

    res.status(200).json({
      message: "Member updated successfully",
      member,
      membershipForm,
    });
  } catch (error) {
    console.error("Update Member Error:", error);
    res.status(500).json({ message: "Server error while updating member" });
  }
};

const deleteMember = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const member = await MembershipForm.findByIdAndDelete(id);
    if (!member) {
      return res.status(404).json({ message: "Member not found" });
    }
    res.status(200).json({ message: "Member deleted successfully" });
  } catch (error) {
    console.error("Delete Member Error:", error);
    res.status(500).json({ message: "Server error while deleting member" });
  }
};

const updateMemberStatus = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!id) {
      res.status(400).json({ message: "Member ID is required." });
      return;
    }

    if (!status || !["freez", "active"].includes(status)) {
      res
        .status(400)
        .json({ message: "Status must be either 'freez' or 'active'." });
      return;
    }

    const updatedMember = await Member.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!updatedMember) {
      res.status(404).json({ message: "Member not found." });
      return;
    }

    res.status(200).json({
      message: `Member status updated to ${status}.`,
      member: updatedMember,
    });
  } catch (error) {
    console.error("Error updating member status:", error);
    res.status(500).json({
      message: "Server error. Could not update status.",
      error: (error as Error).message,
    });
  }
};

export {
  registerMember,
  loginMember,
  handleRefreshToken,
  getAllMember,
  logoutMember,
  getMemberById,
  activateMember,
  updateMemberById,
  deleteMember,
  updateMemberStatus,
};
