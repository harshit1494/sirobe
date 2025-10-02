import mongoose from "mongoose"

const OfficialSchema = new mongoose.Schema(
  {
    name: String,
    affiliation: String,
  },
  { _id: false },
)

const ClinicalTrialSchema = new mongoose.Schema(
  {
    facility: { type: String, index: true },
    city: { type: String, index: true },
    state: { type: String, index: true },
    country: { type: String, index: true },
    minimumAge: { type: Number, index: true },
    maximumAge: { type: Number, index: true },
    sex: {
      type: String,
      enum: ["MALE", "FEMALE", "ALL"],
      default: "ALL",
      index: true,
    },
    overallOfficials: [OfficialSchema],
  },
  { timestamps: true },
)

// Compound index to speed up city top-10 and filters
ClinicalTrialSchema.index({ country: 1, city: 1 })
ClinicalTrialSchema.index({ city: 1 })
ClinicalTrialSchema.index({ sex: 1 })

export default mongoose.models.ClinicalTrial || mongoose.model("ClinicalTrial", ClinicalTrialSchema)
