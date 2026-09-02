import express from "express";
import {
  requestLanguageChange,
  verifyLanguageChange,
} from "../controller/language.js";

const router = express.Router();

router.post("/request", requestLanguageChange);
router.post("/verify", verifyLanguageChange);

export default router;