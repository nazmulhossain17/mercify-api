import mongoose, { Schema, Document, Types } from "mongoose";

export interface IMembershipForm extends Document {
  memberId: Types.ObjectId;

  dateOfBirth: string;
  streetAddress: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;

  emergencyFirstName: string;
  emergencyLastName: string;
  emergencyStreetAddress: string;
  emergencyStreetAddress2?: string;
  emergencyCity: string;
  emergencyState: string;
  emergencyZipCode: string;
  emergencyCountry: string;
  emergencyAreaCode: string;
  emergencyPhoneNumber: string;
  emergencyEmail: string;

  membershipStartDate: string;
  referralName: string;
  referralEmail: string;
  monthlySavings: string;

  willRecommend: "yes" | "maybe" | "no";
  feedbackComment?: string;
  suggestions?: string;

  acknowledgment: boolean;
  signature: string;
  signatureDate: string;

  paymentAmount: string;

  paypalTransactionNumber: string;
}

const membershipFormSchema = new Schema<IMembershipForm>(
  {
    memberId: { type: Schema.Types.ObjectId, ref: "Member", required: true },

    dateOfBirth: { type: String, required: true },
    streetAddress: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zipCode: { type: String, required: true },
    country: { type: String, required: true },

    emergencyFirstName: { type: String, required: true },
    emergencyLastName: { type: String, required: true },
    emergencyStreetAddress: { type: String, required: true },
    emergencyStreetAddress2: { type: String },
    emergencyCity: { type: String, required: true },
    emergencyState: { type: String, required: true },
    emergencyZipCode: { type: String, required: true },
    emergencyCountry: { type: String, required: true },
    emergencyAreaCode: { type: String, required: true },
    emergencyPhoneNumber: { type: String, required: true },
    emergencyEmail: { type: String, required: true },

    membershipStartDate: { type: String, required: true },
    referralName: { type: String, required: true },
    referralEmail: { type: String, required: true },
    monthlySavings: { type: String, required: true },

    willRecommend: {
      type: String,
      enum: ["yes", "maybe", "no"],
      required: true,
    },
    feedbackComment: { type: String },
    suggestions: { type: String },

    acknowledgment: { type: Boolean, required: true },
    signature: { type: String, required: true },
    signatureDate: { type: String, required: true },

    paymentAmount: { type: String, required: true },
    paypalTransactionNumber: { type: String, required: true },
  },
  { timestamps: true }
);
const MembershipForm = mongoose.model<IMembershipForm>(
  "MembershipForm",
  membershipFormSchema
);

export { MembershipForm };
export default MembershipForm;
