import { Request, Response } from "express";
import Member from "../../model/member/member.modal";
import adminfeeModel from "../../model/adminfee/adminfee.model";

export const createAdminFee = async (req: Request, res: Response) => {
  try {
    const { amount, memberId, paymentMethod, transactionId } = req.body;

    // Check if the member exists
    const member = await Member.findById(memberId);
    if (!member) {
      return res.status(404).json({
        message: "Member not found.",
      });
    }

    // Create a new admin fee
    const newAdminFee = new adminfeeModel({
      amount,
      memberId: member._id,
      paymentMethod,
      transactionId,
    });

    await newAdminFee.save();

    res.status(201).json({
      message: "Admin fee created successfully.",
      data: newAdminFee,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Internal server error.",
    });
  }
};

export const getAdminFees = async (req: Request, res: Response) => {
  try {
    const adminFees = await adminfeeModel
      .find()
      .populate("memberId", "fullName email role drivingLicense phoneNumber");

    res.status(200).json({
      message: "Admin fees retrieved successfully.",
      data: adminFees,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Internal server error.",
    });
  }
};
