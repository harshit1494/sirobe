import { Router } from "express"
import { getLocationsDistribution, getDemographics, getTrialsPerCity, getOfficials } from "../controllers/analyticsController.js"

const router = Router()

router.get("/locations", getLocationsDistribution)
router.get("/demographics", getDemographics)
router.get("/trials-per-city", getTrialsPerCity)
router.get("/officials", getOfficials)

export default router
