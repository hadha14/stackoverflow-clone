import express from "express";
import {
  getallusers,
  Login,
  Signup,
  updateprofile,
  forgotPassword,
  verifyOTP,
  getLoginHistory,
} from "../controller/auth.js";
import auth from "../middleware/auth.js";

const router = express.Router();

router.post("/signup", Signup);
router.post("/login", Login);
router.post("/verifyotp", verifyOTP);
router.get("/getalluser", getallusers);
router.patch("/update/:id", auth, updateprofile);
router.post("/forgotpassword", forgotPassword);
router.get("/loginhistory/:id", getLoginHistory);

export default router;