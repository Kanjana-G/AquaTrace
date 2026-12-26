const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");
const upload = require("../middleware/uploadMiddleware");
const {
  createReport,
  getMyReports,
  getAllReports,
  getReportById,
  updateReportStatus,
  addAdminResponse,
  deleteMyReport
} = require("../controllers/reportController");

router.use(protect);

router.post("/", upload.single("image"), createReport);
router.get("/my", getMyReports);
router.get("/:id", getReportById);
router.delete("/:id", deleteMyReport);

// Admin endpoints
router.get("/", adminOnly, getAllReports);
router.put("/:id/status", adminOnly, updateReportStatus);
router.put("/:id/response", adminOnly, addAdminResponse);

module.exports = router;
