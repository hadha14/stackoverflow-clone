import express from "express";
import {
  createPost,
  getAllPosts,
  likePost,
  commentPost,
  sharePost,
  addFriend,
} from "../controller/social.js";

const router = express.Router();

router.post("/create", createPost);
router.get("/getallposts", getAllPosts);
router.post("/like", likePost);
router.post("/comment", commentPost);
router.post("/share", sharePost);
router.post("/addfriend", addFriend);

export default router;