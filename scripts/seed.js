import fs from "fs"
import path from "path"
import dotenv from "dotenv"
import { fileURLToPath } from "url"
import { connectDB } from "../src/db.js"
import { ClinicalTrial } from "../src/models/clinicalTrial.js"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Load environment variables from the backend directory
dotenv.config({ path: path.resolve(__dirname, "../.env") })

const DATA_PATH = path.resolve(__dirname, "../data/ctg-studies.json")

function parseAge(value) {
  if (!value || typeof value !== "string") return null
  const m = value.match(/\d+/)
  return m ? Number.parseInt(m[0], 10) : null
}

function normalizeSex(sex) {
  if (!sex) return "UNKNOWN"
  const s = String(sex).toUpperCase()
  if (["MALE", "FEMALE", "ALL"].includes(s)) return s
  return "UNKNOWN"
}

async function run() {
  console.log("Environment variables:", process.env.MONGODB_URI)
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error("MONGODB_URI is required")

  await connectDB(uri)

  const raw = fs.readFileSync(DATA_PATH, "utf-8")
  const json = JSON.parse(raw)

  const docs = []
  for (const item of json) {
    const proto = item?.protocolSection || {}
    const elig = proto?.eligibilityModule || {}
    const contacts = proto?.contactsLocationsModule || {}
    const locations = Array.isArray(contacts?.locations) ? contacts.locations : []
    const officials = Array.isArray(contacts?.overallOfficials) ? contacts.overallOfficials : []

    const sex = normalizeSex(elig.sex)
    const minAge = parseAge(elig.minimumAge)
    const maxAge = parseAge(elig.maximumAge)

    if (!locations.length) continue

    for (const loc of locations) {
      docs.push({
        facility: loc.facility || null,
        city: loc.city || null,
        state: loc.state || null,
        country: loc.country || null,
        zip: loc.zip || null,
        minimumAge: minAge,
        maximumAge: maxAge,
        sex,
        overallOfficials: officials.map((o) => ({
          name: o.name || null,
          affiliation: o.affiliation || null,
        })),
      })
    }
  }

  console.log(`[v0] Upserting ${docs.length} records...`)
  await ClinicalTrial.deleteMany({})
  await ClinicalTrial.insertMany(docs, { ordered: false })
  console.log("[v0] Seeding complete.")
  process.exit(0)
}

run().catch((err) => {
  console.error("[v0] Seed error:", err)
  process.exit(1)
})
