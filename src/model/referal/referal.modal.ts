import mongoose, { Schema } from "mongoose";
import { IReferral } from "../../types/referal.types";

const referralSchema = new Schema<IReferral>(
  {
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
  },
  { timestamps: true }
);

const Referral = mongoose.model<IReferral>("Referral", referralSchema);
export default Referral;
