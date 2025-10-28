import mongoose, { Schema, Document } from "mongoose";

export interface IMercifyBalance extends Document {
  amount: number;
  createdAt: Date;
}

const MercifyBalanceSchema = new Schema<IMercifyBalance>(
  {
    amount: { type: Number, required: true },
  },
  { timestamps: true }
);

const MercifyBalance = mongoose.model<IMercifyBalance>(
  "MercifyBalance",
  MercifyBalanceSchema
);

export default MercifyBalance;
