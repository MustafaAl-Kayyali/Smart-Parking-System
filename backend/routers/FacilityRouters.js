const express = require("express");
const facilityController = require("../controller/FacilityController");

const router = express.Router();

// Public / Guest + Auth
router.get("/", facilityController.searchFacilities);
router.get("/:id", facilityController.getFacilityById);

module.exports = router;
