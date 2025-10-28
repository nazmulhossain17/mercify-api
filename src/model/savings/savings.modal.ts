import mongoose, { Schema, Document } from "mongoose";

export interface ISaving extends Document {
  memberId: mongoose.Types.ObjectId; // ✅ match schema
  savings_amount: number;
  transactionId: string;
  status: "pending" | "completed" | "failed";
  payment_method: string;
  entryDate: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const savingSchema = new Schema<ISaving>(
  {
    memberId: {
      type: Schema.Types.ObjectId,
      ref: "Member",
      required: true,
    },
    savings_amount: {
      type: Number,
      required: true,
    },
    transactionId: {
      type: String,
    },
    status: {
      type: String,
      enum: ["pending", "completed", "failed"],
      default: "pending",
    },
    payment_method: {
      type: String,
      required: true,
    },
    entryDate: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

const Saving = mongoose.model<ISaving>("Saving", savingSchema);
export default Saving;
