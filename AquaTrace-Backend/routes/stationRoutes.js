const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");
const {
  createStation,
  getStations,
  getStationById,
  updateStation,
  deleteStation,
  addReading,
  getReadings,
  getStationTrends
} = require("../controllers/stationController");

router.get("/", protect, getStations);
router.get("/:id", protect, getStationById);
router.get("/:id/readings", protect, getReadings);
router.get("/:id/trends", protect, getStationTrends);

router.post("/", protect, adminOnly, createStation);
router.put("/:id", protect, adminOnly, updateStation);
router.delete("/:id", protect, adminOnly, deleteStation);
router.post("/:id/readings", protect, adminOnly, addReading);

module.exports = router;
