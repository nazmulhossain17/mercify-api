import mongoose, { Schema, Document } from "mongoose";

export interface ApplicationDocument extends Document {
  memberId: mongoose.Types.ObjectId;
  applicationDate: Date;
  amountRequested: number;
  status: "pending" | "approved" | "rejected"; // enum
  documentUrl?: string;
  adminNotes?: string;
  decisionDate?: Date;
  purpose?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const loanApplicationSchema = new Schema<ApplicationDocument>(
  {
    memberId: {
      type: Schema.Types.ObjectId,
      ref: "Member", // reference to your members collection
      required: true,
    },
    applicationDate: {
      type: Date,
      default: Date.now,
    },
    amountRequested: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    documentUrl: {
      type: String,
      maxlength: 255,
    },
    adminNotes: {
      type: String,
    },
    decisionDate: {
      type: Date,
    },
    purpose: {
      type: String,
    }
  },
  {
    timestamps: true, // optional: adds createdAt and updatedAt
  }
);

export const LoanApplication = mongoose.model<ApplicationDocument>(
  "LoanApplication",
  loanApplicationSchema
);
