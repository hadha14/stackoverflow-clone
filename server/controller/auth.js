import mongoose from "mongoose";
import user from "../models/auth.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import { UAParser } from "ua-parser-js";

const transporter = nodemailer.createTransport({
  host: "smtp.ethereal.email",
  port: 587,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

export const Signup = async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const exisitinguser = await user.findOne({ email });
    if (exisitinguser) {
      return res.status(404).json({ message: "User already exist" });
    }
    const hashpassword = await bcrypt.hash(password, 12);
    const newuser = await user.create({ name, email, password: hashpassword });
    const token = jwt.sign(
      { email: newuser.email, id: newuser._id },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );
    res.status(200).json({ data: newuser, token });
  } catch (error) {
    console.log(error);
    res.status(500).json("something went wrong..");
  }
};

export const Login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const existingUser = await user.findOne({ email });
    if (!existingUser) {
      return res.status(404).json({ message: "User does not exist" });
    }
    const isPasswordCorrect = await bcrypt.compare(password, existingUser.password);
    if (!isPasswordCorrect) {
      return res.status(400).json({ message: "Invalid password" });
    }

    const userAgent = req.headers["user-agent"] || "";
    const parser = new UAParser(userAgent);
    const browserName = parser.getBrowser().name || "Unknown";
    const osName = parser.getOS().name || "Unknown";
    const deviceType = parser.getDevice().type || "desktop";
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "Unknown";

    // Mobile time restriction (10 AM - 1 PM)
    if (deviceType === "mobile") {
      const now = new Date();
      const hours = now.getHours();
      if (hours < 10 || hours >= 13) {
        return res.status(403).json({
          message: "Mobile login is only allowed between 10:00 AM and 1:00 PM.",
        });
      }
    }

    // Microsoft browser - direct access
    const isMicrosoft = browserName.toLowerCase().includes("edge") ||
      browserName.toLowerCase().includes("ie") ||
      browserName.toLowerCase().includes("internet explorer");

    // Chrome - OTP required
    const isChrome = browserName.toLowerCase().includes("chrome") && !isMicrosoft;

    if (isChrome) {
      const otp = generateOTP();
      const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
      await user.findByIdAndUpdate(existingUser._id, { otp, otpExpiry });

      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: existingUser.email,
        subject: "Your OTP for Login",
        text: `Your OTP is: ${otp}. Valid for 10 minutes.`,
      });

      return res.status(200).json({
        message: "OTP sent to your email. Please verify.",
        requireOTP: true,
        userId: existingUser._id,
      });
    }

    // Save login history
    const loginEntry = { browser: browserName, os: osName, device: deviceType, ip };
    await user.findByIdAndUpdate(existingUser._id, {
      $push: { loginHistory: loginEntry },
    });

    const token = jwt.sign(
      { email: existingUser.email, id: existingUser._id },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );
    res.status(200).json({ data: existingUser, token });
  } catch (error) {
    console.log(error);
    res.status(500).json("something went wrong..");
  }
};

export const verifyOTP = async (req, res) => {
  const { userId, otp } = req.body;
  try {
    const existingUser = await user.findById(userId);
    if (!existingUser) return res.status(404).json({ message: "User not found" });

    if (existingUser.otp !== otp || new Date() > existingUser.otpExpiry) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    const userAgent = req.headers["user-agent"] || "";
    const parser = new UAParser(userAgent);
    const browserName = parser.getBrowser().name || "Unknown";
    const osName = parser.getOS().name || "Unknown";
    const deviceType = parser.getDevice().type || "desktop";
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "Unknown";

    await user.findByIdAndUpdate(existingUser._id, {
      otp: null,
      otpExpiry: null,
      $push: { loginHistory: { browser: browserName, os: osName, device: deviceType, ip } },
    });

    const token = jwt.sign(
      { email: existingUser.email, id: existingUser._id },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );
    res.status(200).json({ data: existingUser, token });
  } catch (error) {
    res.status(500).json("something went wrong..");
  }
};

export const getallusers = async (req, res) => {
  try {
    const alluser = await user.find();
    res.status(200).json({ data: alluser });
  } catch (error) {
    res.status(500).json("something went wrong..");
  }
};

export const updateprofile = async (req, res) => {
  const { id: _id } = req.params;
  const { name, about, tags } = req.body.editForm;
  if (!mongoose.Types.ObjectId.isValid(_id)) {
    return res.status(400).json({ message: "User unavailable" });
  }
  try {
    const updateprofile = await user.findByIdAndUpdate(
      _id,
      { $set: { name, about, tags } },
      { new: true }
    );
    res.status(200).json({ data: updateprofile });
  } catch (error) {
    res.status(500).json("something went wrong..");
  }
};

export const getLoginHistory = async (req, res) => {
  const { id } = req.params;
  try {
    const existingUser = await user.findById(id);
    if (!existingUser) return res.status(404).json({ message: "User not found" });
    res.status(200).json({ loginHistory: existingUser.loginHistory });
  } catch (error) {
    res.status(500).json("something went wrong..");
  }
};

export const forgotPassword = async (req, res) => {
  const { email, phone } = req.body;
  try {
    const existingUser = await user.findOne(email ? { email } : { phone });
    if (!existingUser) {
      return res.status(404).json({ message: "User not found" });
    }
    const today = new Date();
    if (existingUser.lastPasswordReset) {
      const lastReset = new Date(existingUser.lastPasswordReset);
      if (
        lastReset.getDate() === today.getDate() &&
        lastReset.getMonth() === today.getMonth() &&
        lastReset.getFullYear() === today.getFullYear()
      ) {
        return res.status(400).json({ message: "You can use this option only one time per day." });
      }
    }
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let newPassword = "";
    for (let i = 0; i < 10; i++) {
      newPassword += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const hashpassword = await bcrypt.hash(newPassword, 12);
    await user.findByIdAndUpdate(existingUser._id, {
      password: hashpassword,
      lastPasswordReset: today,
    });
    res.status(200).json({ message: "Password reset successful", newPassword });
  } catch (error) {
    res.status(500).json("something went wrong..");
  }
};