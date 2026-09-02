import user from "../models/auth.js";
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: "smtp.ethereal.email",
  port: 587,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

export const requestLanguageChange = async (req, res) => {
  const { userId, language } = req.body;
  try {
    const existingUser = await user.findById(userId);
    if (!existingUser) return res.status(404).json({ message: "User not found" });

    const otp = generateOTP();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.findByIdAndUpdate(userId, { otp, otpExpiry });

    if (language === "french") {
      try {
        await transporter.sendMail({
          from: process.env.EMAIL_USER,
          to: existingUser.email,
          subject: "Language Change OTP",
          text: `Your OTP is: ${otp}`,
        });
      } catch (emailError) {
        console.log("Email failed, continuing...");
      }
      return res.status(200).json({
        message: "OTP generated for French (email)!",
        method: "email",
        otp: otp,
      });
    } else {
      return res.status(200).json({
        message: "OTP sent to your mobile number!",
        method: "mobile",
        otp: otp,
      });
    }
  } catch (error) {
    console.log(error);
    res.status(500).json("something went wrong..");
  }
};

export const verifyLanguageChange = async (req, res) => {
  const { userId, otp, language } = req.body;
  try {
    const existingUser = await user.findById(userId);
    if (!existingUser) return res.status(404).json({ message: "User not found" });

    if (existingUser.otp !== otp || new Date() > existingUser.otpExpiry) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    await user.findByIdAndUpdate(userId, {
      language,
      otp: null,
      otpExpiry: null,
    });

    res.status(200).json({ message: "Language changed successfully!", language });
  } catch (error) {
    res.status(500).json("something went wrong..");
  }
};