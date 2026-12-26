const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");
const upload = require("../middleware/uploadMiddleware");
const {
  createPost,
  getPosts,
  getPostById,
  updatePost,
  deletePost,
  toggleLike,
  addComment,
  deleteComment,
  moderatePost
} = require("../controllers/postController");

router.use(protect);

router.get("/", getPosts);
router.get("/:id", getPostById);
router.post("/", upload.single("image"), createPost);
router.put("/:id", upload.single("image"), updatePost);
router.delete("/:id", deletePost);
router.put("/:id/like", toggleLike);
router.post("/:id/comments", addComment);
router.delete("/:id/comments/:commentId", deleteComment);
router.put("/:id/moderation", adminOnly, moderatePost);

module.exports = router;
