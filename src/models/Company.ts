import { Schema, model, models } from "mongoose";
const companySchema = new Schema({
  key: { type: String, default: "primary", unique: true }, name: { type: String, required: true }, legalName: String,
  phone: { type: String, required: true }, email: String, website: String, taxId: String,
  headOffice: { type: Schema.Types.ObjectId, ref: "Station" },
  brand: { primaryColor: { type: String, default: "#0B4F6C" }, accentColor: { type: String, default: "#E8A73A" }, logoUrl: String },
  active: { type: Boolean, default: true },
}, { timestamps: true });
export const Company = models.Company || model("Company", companySchema);
