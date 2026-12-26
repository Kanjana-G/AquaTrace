const Station = require("../models/Station");

// POST /api/stations
const createStation = async (req, res, next) => {
  try {
    const station = await Station.create({
      ...req.body,
      createdBy: req.user._id
    });
    res.status(201).json({ message: "Station created successfully", station });
  } catch (error) {
    next(error);
  }
};

// GET /api/stations
const getStations = async (req, res, next) => {
  try {
    const stations = await Station.find().sort({ createdAt: -1 });
    res.json({ count: stations.length, stations });
  } catch (error) {
    next(error);
  }
};

// GET /api/stations/:id
const getStationById = async (req, res, next) => {
  try {
    const station = await Station.findById(req.params.id);
    if (!station) return res.status(404).json({ message: "Station not found" });
    res.json({ station });
  } catch (error) {
    next(error);
  }
};

// PUT /api/stations/:id
const updateStation = async (req, res, next) => {
  try {
    const allowedFields = ["stationName", "location", "district", "latitude", "longitude", "stationType", "status"];
    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const station = await Station.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });
    if (!station) return res.status(404).json({ message: "Station not found" });
    res.json({ message: "Station updated successfully", station });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/stations/:id
const deleteStation = async (req, res, next) => {
  try {
    const station = await Station.findByIdAndDelete(req.params.id);
    if (!station) return res.status(404).json({ message: "Station not found" });
    res.json({ message: "Station deleted successfully" });
  } catch (error) {
    next(error);
  }
};

// POST /api/stations/:id/readings
const addReading = async (req, res, next) => {
  try {
    const { waterLevel, rainfall, recordedAt } = req.body;
    if (waterLevel === undefined || !recordedAt) {
      return res.status(400).json({ message: "waterLevel and recordedAt are required" });
    }

    const station = await Station.findById(req.params.id);
    if (!station) return res.status(404).json({ message: "Station not found" });

    station.readings.push({
      waterLevel: Number(waterLevel),
      rainfall: rainfall === undefined || rainfall === "" ? null : Number(rainfall),
      recordedAt: new Date(recordedAt)
    });

    await station.save();
    res.status(201).json({
      message: "Groundwater reading added successfully",
      station
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/stations/:id/readings
const getReadings = async (req, res, next) => {
  try {
    const station = await Station.findById(req.params.id).select("stationName readings");
    if (!station) return res.status(404).json({ message: "Station not found" });

    const readings = [...station.readings].sort(
      (a, b) => new Date(a.recordedAt) - new Date(b.recordedAt)
    );
    res.json({ stationName: station.stationName, readings });
  } catch (error) {
    next(error);
  }
};

// GET /api/stations/:id/trends
const getStationTrends = async (req, res, next) => {
  try {
    const station = await Station.findById(req.params.id).select("stationName readings");
    if (!station) return res.status(404).json({ message: "Station not found" });

    const readings = [...station.readings].sort(
      (a, b) => new Date(a.recordedAt) - new Date(b.recordedAt)
    );

    if (readings.length < 2) {
      return res.json({
        stationName: station.stationName,
        classification: "Insufficient data",
        message: "At least two readings are required to calculate a trend.",
        readings
      });
    }

    const first = readings[0].waterLevel;
    const latest = readings[readings.length - 1].waterLevel;
    const change = Number((latest - first).toFixed(2));
    // Water depth is measured in metres below ground level (m bgl).
    // A higher depth means groundwater is farther below the ground surface.
    let classification = "Stable";
    if (change > 0.5) classification = "Declining";
    if (change < -0.5) classification = "Improving";

    res.json({
      stationName: station.stationName,
      firstReading: first,
      latestReading: latest,
      change,
      unit: "metres below ground level (m bgl)",
      classification,
      note: "This is a simple comparison of the first and latest stored readings, not a scientifically validated groundwater assessment.",
      readings
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createStation,
  getStations,
  getStationById,
  updateStation,
  deleteStation,
  addReading,
  getReadings,
  getStationTrends
};
