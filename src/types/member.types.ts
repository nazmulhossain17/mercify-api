import { Types } from "mongoose";

export interface IMember {
  fullName: string;
  email: string;
  password: string;
  drivingLicense?: string;
  role: string;
  active: boolean;
  status?: string;
  phoneNumber: string;
  referalId: Types.ObjectId; // linked to Referral collection
  loanEligibility?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
