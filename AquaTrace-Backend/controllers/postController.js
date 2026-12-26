const Post = require("../models/Post");

const getImagePath = (req) => (req.file ? `/uploads/${req.file.filename}` : "");

// POST /api/posts
const createPost = async (req, res, next) => {
  try {
    const { title, content, category } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: "Title and content are required" });
    }

    const post = await Post.create({
      userId: req.user._id,
      title,
      content,
      category,
      image: getImagePath(req)
    });

    res.status(201).json({ message: "Post created successfully", post });
  } catch (error) {
    next(error);
  }
};

// GET /api/posts
const getPosts = async (req, res, next) => {
  try {
    const filter = req.user.role === "admin" ? {} : { status: "Visible" };
    const posts = await Post.find(filter)
      .populate("userId", "name role")
      .populate("comments.userId", "name role")
      .sort({ createdAt: -1 });

    res.json({ count: posts.length, posts });
  } catch (error) {
    next(error);
  }
};

// GET /api/posts/:id
const getPostById = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate("userId", "name role")
      .populate("comments.userId", "name role");

    if (!post || (post.status === "Hidden" && req.user.role !== "admin")) {
      return res.status(404).json({ message: "Post not found" });
    }
    res.json({ post });
  } catch (error) {
    next(error);
  }
};

// PUT /api/posts/:id
const updatePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    if (post.userId.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "You can only edit your own post" });
    }

    ["title", "content", "category"].forEach((field) => {
      if (req.body[field] !== undefined) post[field] = req.body[field];
    });
    if (req.file) post.image = getImagePath(req);

    await post.save();
    res.json({ message: "Post updated successfully", post });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/posts/:id
const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    if (post.userId.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "You can only delete your own post" });
    }

    await post.deleteOne();
    res.json({ message: "Post deleted successfully" });
  } catch (error) {
    next(error);
  }
};

// PUT /api/posts/:id/like
const toggleLike = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post || post.status === "Hidden") {
      return res.status(404).json({ message: "Post not found" });
    }

    const userId = req.user._id;
    const alreadyLiked = post.likes.some((id) => id.toString() === userId.toString());

    if (alreadyLiked) {
      post.likes.pull(userId);
    } else {
      post.likes.addToSet(userId);
    }

    await post.save();
    res.json({
      message: alreadyLiked ? "Like removed" : "Post liked",
      likesCount: post.likes.length,
      liked: !alreadyLiked
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/posts/:id/comments
const addComment = async (req, res, next) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ message: "Comment content is required" });
    }

    const post = await Post.findById(req.params.id);
    if (!post || post.status === "Hidden") {
      return res.status(404).json({ message: "Post not found" });
    }

    post.comments.push({ userId: req.user._id, content: content.trim() });
    await post.save();

    const updatedPost = await Post.findById(post._id)
      .populate("comments.userId", "name role");

    res.status(201).json({
      message: "Comment added successfully",
      comments: updatedPost.comments
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/posts/:id/comments/:commentId
const deleteComment = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const comment = post.comments.id(req.params.commentId);
    if (!comment) return res.status(404).json({ message: "Comment not found" });

    if (comment.userId.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "You can only delete your own comment" });
    }

    comment.deleteOne();
    await post.save();
    res.json({ message: "Comment deleted successfully" });
  } catch (error) {
    next(error);
  }
};

// Admin only: PUT /api/posts/:id/moderation
const moderatePost = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!["Visible", "Hidden"].includes(status)) {
      return res.status(400).json({ message: "Status must be Visible or Hidden" });
    }

    const post = await Post.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!post) return res.status(404).json({ message: "Post not found" });

    res.json({ message: "Post moderation updated", post });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createPost,
  getPosts,
  getPostById,
  updatePost,
  deletePost,
  toggleLike,
  addComment,
  deleteComment,
  moderatePost
};
