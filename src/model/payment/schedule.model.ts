import mongoose, { Schema, Document } from "mongoose";

export interface IScheduledPayment extends Document {
  memberId: mongoose.Types.ObjectId;
  applicationId: mongoose.Types.ObjectId;
  accountName: string;
  amount: number;
  paymentMethod: string;
  scheduleDate: Date;
  status:"processing" | "completed" | "failed";
  createdAt?: Date;
  updatedAt?: Date;
  lastScheduledAt?: Date;
  paymentType:"loan"| "monthly_savings"| "admin_fee";
}
 
 
const scheduledPaymentSchema = new Schema<IScheduledPayment>(
  {
    memberId: { type: Schema.Types.ObjectId, ref: "Member", required: true },
     applicationId: {
      type: Schema.Types.ObjectId,
      ref: "LoanApplication", // ✅ matches your actual model
      required: true,
    },
    accountName: { type: String, required: true },
    amount: { type: Number, required: true },
    paymentMethod: { type: String, required: true },
    scheduleDate: { type: Date, required: true },
    status: { type: String, enum: ["processing", "completed", "failed"], default: "processing" },
    lastScheduledAt: { type: Date },
    paymentType:{ type: String, enum: ["loan", "monthly_savings", "admin_fee"],  required: true },
  },
  { timestamps: true }
);

const ScheduledPayment = mongoose.model<IScheduledPayment>(
  "ScheduledPayment",
  scheduledPaymentSchema
);

export default ScheduledPayment;
