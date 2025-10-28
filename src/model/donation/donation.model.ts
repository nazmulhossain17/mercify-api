import mongoose, { Schema, Document } from "mongoose";

export interface IDonation extends Document {
  totalAmount: number;
  donorFirstName: string;
  donorLastName: string;
  email: string;
  message?: string;
  paymentMethod: string;
  transactionId: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const DonationSchema: Schema = new Schema(
  {
    totalAmount: { type: Number, required: true },
    donorFirstName: { type: String, required: true },
    donorLastName: { type: String, required: true },
    email: { type: String, required: true },
    message: { type: String },
    paymentMethod: { type: String, required: true },
    transactionId: { type: String, required: true, unique: true },
  },
  { timestamps: true }
);

export default mongoose.model<IDonation>("Donation", DonationSchema);
