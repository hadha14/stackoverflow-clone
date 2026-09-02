import express from "express";
import {
  addAnswerPoints,
  upvoteAnswer,
  downvoteAnswer,
  transferPoints,
} from "../controller/points.js";

const router = express.Router();

router.post("/addpoints", addAnswerPoints);
router.post("/upvote", upvoteAnswer);
router.post("/downvote", downvoteAnswer);
router.post("/transfer", transferPoints);

export default router;