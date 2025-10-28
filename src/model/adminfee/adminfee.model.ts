import { Schema, model, Document } from "mongoose";

export interface AdminFee extends Document {
  amount: number;
  memberId: Schema.Types.ObjectId;
  paymentMethod?: string;
  transactionId?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const AdminFeeSchema = new Schema<AdminFee>(
  {
    amount: { type: Number, required: true },
    memberId: { type: Schema.Types.ObjectId, ref: "Member", required: true },
    paymentMethod: { type: String },
    transactionId: { type: String },
  },
  { timestamps: true }
);

export default model<AdminFee>("AdminFee", AdminFeeSchema);
