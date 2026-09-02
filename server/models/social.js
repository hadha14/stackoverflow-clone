import mongoose from "mongoose";

const commentSchema = new mongoose.Schema({
  userid: { type: String },
  username: { type: String },
  comment: { type: String },
  commentedon: { type: Date, default: Date.now },
});

const socialSchema = new mongoose.Schema({
  userid: { type: String, required: true },
  username: { type: String, required: true },
  content: { type: String },
  mediaUrl: { type: String },
  mediaType: { type: String, enum: ["image", "video", "text"] },
  likes: { type: [String], default: [] },
  comments: { type: [commentSchema], default: [] },
  shares: { type: Number, default: 0 },
  postedon: { type: Date, default: Date.now },
});

export default mongoose.model("social", socialSchema);