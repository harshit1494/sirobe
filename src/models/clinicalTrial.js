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
    state: String,
    country: { type: String, index: true },
    zip: String,
    minimumAge: { type: Number, index: true },
    maximumAge: { type: Number },
    sex: { type: String, enum: ["MALE", "FEMALE", "ALL", "UNKNOWN"], index: true },
    overallOfficials: [OfficialSchema],
  },
  { timestamps: true },
)

ClinicalTrialSchema.index({ country: 1, city: 1 })
ClinicalTrialSchema.index({ facility: 1 })

export const ClinicalTrial = mongoose.model("ClinicalTrial", ClinicalTrialSchema)
