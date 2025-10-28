import mongoose, { Schema, Document } from "mongoose";

export interface IProject extends Document {
  projectName: string;
  projectType: string;
  description?: string;
  targetAmount: number;
  currentAmount?: number;
  startDate: Date;
  endDate: Date;
  status: "Active" | "Inactive" | "Completed";
  imageUrl?: string;
}

const projectSchema = new Schema<IProject>(
  {
    projectName: { type: String, required: true, trim: true },
    projectType: { type: String, required: true },
    description: { type: String },
    targetAmount: { type: Number, required: true },
    currentAmount: { type: Number, default: 0 },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ["Active", "Inactive", "Completed"],
      default: "Active",
    },
    imageUrl: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model<IProject>("Project", projectSchema);
