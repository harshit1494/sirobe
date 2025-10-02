import { ClinicalTrial } from "../models/clinicalTrial.js"

// GET /api/analytics/locations?year=2020
export async function getLocationsDistribution(req, res, next) {
  try {
    const year = parseInt(req.query.year) || 0
    const matchStage = { country: { $exists: true, $ne: null, $ne: "" } }
    
    // Add year filter if provided
    if (year > 0) {
      matchStage.createdAt = { $gte: new Date(`${year}-01-01`) }
    }

    const result = await ClinicalTrial.aggregate([
      { $match: matchStage },
      { $group: { _id: "$country", facilities: { $sum: 1 } } },
      { $project: { country: "$_id", facilities: 1, _id: 0 } },
      { $sort: { facilities: -1, country: 1 } },
    ])
    res.json({ data: result })
  } catch (err) {
    next(err)
  }
}

// GET /api/analytics/demographics
// Returns sex distribution and simple age buckets based on minimumAge
export async function getDemographics(req, res, next) {
  try {
    const sexAgg = await ClinicalTrial.aggregate([
      {
        $group: {
          _id: {
            $cond: [{ $in: ["$sex", ["MALE", "FEMALE", "ALL"]] }, "$sex", "UNKNOWN"],
          },
          count: { $sum: 1 },
        },
      },
      { $project: { sex: "$_id", count: 1, _id: 0 } },
      { $sort: { sex: 1 } },
    ])

    // Age buckets from minimumAge
    const ageAgg = await ClinicalTrial.aggregate([
      {
        $project: {
          minAge: {
            $cond: [{ $ifNull: ["$minimumAge", false] }, "$minimumAge", null],
          },
        },
      },
      {
        $bucket: {
          groupBy: "$minAge",
          boundaries: [0, 18, 30, 45, 60, 75, 200],
          default: "Unknown",
          output: { count: { $sum: 1 } },
        },
      },
    ])

    // Normalize bucket labels
    const bucketLabels = [
      { key: 0, label: "0-17" },
      { key: 18, label: "18-29" },
      { key: 30, label: "30-44" },
      { key: 45, label: "45-59" },
      { key: 60, label: "60-74" },
      { key: 75, label: "75+" },
    ]
    const ageBuckets = ageAgg.map((b) => {
      if (b._id === "Unknown") return { bucket: "Unknown", count: b.count }
      const found = bucketLabels.find((x) => x.key === b._id)
      return { bucket: found ? found.label : String(b._id), count: b.count }
    })

    res.json({ data: { sex: sexAgg, age: ageBuckets } })
  } catch (err) {
    next(err)
  }
}

// GET /api/analytics/trials-per-city?top=10
export async function getTrialsPerCity(req, res, next) {
  try {
    const top = Math.min(Math.max(Number.parseInt(req.query.top || "10", 10), 1), 100)
    const result = await ClinicalTrial.aggregate([
      { $match: { city: { $exists: true, $ne: null, $ne: "" } } },
      { $group: { _id: "$city", trials: { $sum: 1 } } },
      { $project: { city: "$_id", trials: 1, _id: 0 } },
      { $sort: { trials: -1, city: 1 } },
      { $limit: top },
    ])
    res.json({ data: result })
  } catch (err) {
    next(err)
  }
}

// GET /api/analytics/officials?page=1&limit=20
export async function getOfficials(req, res, next) {
  try {
    const page = Math.max(parseInt(req.query.page || "1", 10), 1)
    const limit = Math.min(Math.max(parseInt(req.query.limit || "20", 10), 1), 100)
    const skip = (page - 1) * limit

    const result = await ClinicalTrial.aggregate([
      { $unwind: "$overallOfficials" },
      { $match: { "overallOfficials.name": { $exists: true, $ne: null, $ne: "" } } },
      { 
        $group: { 
          _id: "$overallOfficials.name",
          affiliation: { $first: "$overallOfficials.affiliation" },
          trials: { $sum: 1 },
          countries: { $addToSet: "$country" }
        } 
      },
      { 
        $project: { 
          name: "$_id", 
          affiliation: 1, 
          trials: 1, 
          countries: 1,
          _id: 0 
        } 
      },
      { $sort: { trials: -1, name: 1 } },
      { $skip: skip },
      { $limit: limit },
    ])

    const total = await ClinicalTrial.aggregate([
      { $unwind: "$overallOfficials" },
      { $match: { "overallOfficials.name": { $exists: true, $ne: null, $ne: "" } } },
      { $group: { _id: "$overallOfficials.name" } },
      { $count: "total" }
    ])

    res.json({ 
      data: result, 
      pagination: {
        page,
        limit,
        total: total[0]?.total || 0,
        pages: Math.ceil((total[0]?.total || 0) / limit)
      }
    })
  } catch (err) {
    next(err)
  }
}
