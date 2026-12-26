const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000
    }
  },
  { timestamps: true }
);

const postSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000
    },
    category: {
      type: String,
      enum: ["Local Observation", "Conservation", "Discussion", "Official Announcement"],
      default: "Discussion"
    },
    image: {
      type: String,
      default: ""
    },
    likes: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }],
    comments: {
      type: [commentSchema],
      default: []
    },
    status: {
      type: String,
      enum: ["Visible", "Hidden"],
      default: "Visible"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Post", postSchema);
