import express from "express";
import {
  createOrder,
  verifyPayment,
  getSubscription,
} from "../controller/payment.js";

const router = express.Router();

router.post("/createorder", createOrder);
router.post("/verify", verifyPayment);
router.get("/subscription/:id", getSubscription);

export default router;