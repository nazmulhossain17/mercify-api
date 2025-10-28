import mongoose, { Schema, Document } from "mongoose";

export interface IPayment extends Document {
  memberId: mongoose.Types.ObjectId;
  applicationId?: mongoose.Types.ObjectId;
  amount: number;
  paymentDate: Date;
  paymentMethod?: string;
  status: "pending" | "completed" | "failed";
  paymentType: "loan" | "monthly_savings" | "admin_fee";
  transactionId?: string;
  createdAt?: Date;
  updatedAt?: Date;
  isSchedule?: boolean;
}

const paymentSchema = new Schema<IPayment>(
  {
    memberId: { type: Schema.Types.ObjectId, ref: "Member", required: true },

    // ✅ applicationId is optional — required only for loan payments
    applicationId: {
      type: Schema.Types.ObjectId,
      ref: "LoanApplication",
      required: function (this: IPayment) {
        return this.paymentType === "loan";
      },
    },

    amount: { type: Number, required: true },
    paymentDate: { type: Date, default: Date.now },
    paymentMethod: { type: String, default: "manual" },
    status: {
      type: String,
      enum: ["pending", "completed", "failed"],
      default: "pending",
    },
    paymentType: {
      type: String,
      enum: ["loan", "monthly_savings", "admin_fee"],
      required: true,
    },
    transactionId: { type: String },
    isSchedule: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Payment = mongoose.model<IPayment>("Payment", paymentSchema);
export default Payment;
