import mongoose, { Schema } from "mongoose";
import { IMember } from "../../types/member.types";

const memberSchema = new Schema<IMember>(
  {
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, default: "member" },
    drivingLicense: { type: String },
    active: { type: Boolean, default: false },
    phoneNumber: { type: String, required: true },
    status: { type: String, default: "active" },
    referalId: {
      type: Schema.Types.ObjectId,
      ref: "Referral",
      required: true,
    },
    loanEligibility: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Member = mongoose.model<IMember>("Member", memberSchema);
export default Member;
