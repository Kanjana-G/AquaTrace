const Report = require("../models/Report");

const getImagePath = (req) => (req.file ? `/uploads/${req.file.filename}` : "");

// POST /api/reports
const createReport = async (req, res, next) => {
  try {
    const { reportType, title, description, location, latitude, longitude } = req.body;

    if (!reportType || !title || !description || !location) {
      return res.status(400).json({
        message: "reportType, title, description and location are required"
      });
    }

    if (!["Water Issue", "Location Suggestion"].includes(reportType)) {
      return res.status(400).json({
        message: "reportType must be Water Issue or Location Suggestion"
      });
    }

    const report = await Report.create({
      userId: req.user._id,
      reportType,
      title,
      description,
      location,
      latitude: latitude === undefined || latitude === "" ? null : Number(latitude),
      longitude: longitude === undefined || longitude === "" ? null : Number(longitude),
      image: getImagePath(req)
    });

    res.status(201).json({ message: "Report submitted successfully", report });
  } catch (error) {
    next(error);
  }
};

// GET /api/reports/my
const getMyReports = async (req, res, next) => {
  try {
    const reports = await Report.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ count: reports.length, reports });
  } catch (error) {
    next(error);
  }
};

// GET /api/reports (admin)
const getAllReports = async (req, res, next) => {
  try {
    const reports = await Report.find()
      .populate("userId", "name email")
      .populate("reviewedBy", "name")
      .sort({ createdAt: -1 });
    res.json({ count: reports.length, reports });
  } catch (error) {
    next(error);
  }
};

// GET /api/reports/:id
const getReportById = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate("userId", "name email")
      .populate("reviewedBy", "name");

    if (!report) return res.status(404).json({ message: "Report not found" });

    const isOwner = report.userId._id.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({ message: "You cannot view this report" });
    }

    res.json({ report });
  } catch (error) {
    next(error);
  }
};

// PUT /api/reports/:id/status (admin)
const updateReportStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ["Pending", "Under Review", "In Progress", "Resolved", "Accepted", "Rejected"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid report status" });
    }

    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { status, reviewedBy: req.user._id },
      { new: true, runValidators: true }
    );

    if (!report) return res.status(404).json({ message: "Report not found" });
    res.json({ message: "Report status updated successfully", report });
  } catch (error) {
    next(error);
  }
};

// PUT /api/reports/:id/response (admin)
const addAdminResponse = async (req, res, next) => {
  try {
    const { adminResponse } = req.body;
    if (!adminResponse || !adminResponse.trim()) {
      return res.status(400).json({ message: "Admin response is required" });
    }

    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { adminResponse: adminResponse.trim(), reviewedBy: req.user._id },
      { new: true, runValidators: true }
    );

    if (!report) return res.status(404).json({ message: "Report not found" });
    res.json({ message: "Admin response added successfully", report });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/reports/:id (owner; pending reports only)
const deleteMyReport = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ message: "Report not found" });

    if (report.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You can only delete your own report" });
    }
    if (report.status !== "Pending") {
      return res.status(400).json({ message: "Only pending reports can be deleted" });
    }

    await report.deleteOne();
    res.json({ message: "Report deleted successfully" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReport,
  getMyReports,
  getAllReports,
  getReportById,
  updateReportStatus,
  addAdminResponse,
  deleteMyReport
};
