import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import userroutes from "./routes/auth.js";
import { setServers } from "node:dns/promises";
setServers(["1.1.1.1", "8.8.8.8"]);
import questionroute from "./routes/question.js";
import answerroutes from "./routes/answer.js";
import pointsroutes from "./routes/points.js";
import socialroutes from "./routes/social.js";
import languageroutes from "./routes/language.js";
import paymentroutes from "./routes/payment.js"
const app = express();
dotenv.config();
app.use(express.json({ limit: "30mb", extended: true }));
app.use(express.urlencoded({ limit: "30mb", extended: true }));
app.use(cors());
app.get("/", (_req, res) => {
  res.send("Stackoverflow clone is running perfect");
});
app.use("/user", userroutes);
app.use("/question", questionroute);
app.use("/answer", answerroutes);
app.use("/points", pointsroutes);
app.use("/social", socialroutes)
app.use('/language', languageroutes)
app.use("/payment", paymentroutes)
const PORT = process.env.PORT || 5000;
const databaseurl = process.env.MONGODB_URL;

mongoose
  .connect(databaseurl, {})
  .then(() => {
    console.log("✅ Connected to MongoDB");
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err.message);
  });
