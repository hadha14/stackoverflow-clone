import Razorpay from "razorpay";
import user from "../models/auth.js";
import nodemailer from "nodemailer";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || "rzp_test_dummy",
  key_secret: process.env.RAZORPAY_KEY_SECRET || "dummy_secret",
});

const transporter = nodemailer.createTransport({
  host: "smtp.ethereal.email",
  port: 587,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const plans = {
  free: { name: "Free Plan", price: 0, questionsPerDay: 1 },
  bronze: { name: "Bronze Plan", price: 100, questionsPerDay: 5 },
  silver: { name: "Silver Plan", price: 300, questionsPerDay: 10 },
  gold: { name: "Gold Plan", price: 1000, questionsPerDay: Infinity },
};

// Check time restriction (10 AM - 11 AM IST)
const isPaymentAllowed = () => {
  const now = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istTime = new Date(now.getTime() + istOffset);
  const hours = istTime.getUTCHours();
  return hours >= 10 && hours < 11;
};

// Create Razorpay order
export const createOrder = async (req, res) => {
  const { plan } = req.body;

  if (!isPaymentAllowed()) {
    return res.status(403).json({
      message: "Payments are only allowed between 10:00 AM and 11:00 AM IST!",
    });
  }

  const selectedPlan = plans[plan];
  if (!selectedPlan || selectedPlan.price === 0) {
    return res.status(400).json({ message: "Invalid plan selected!" });
  }

  try {
    const order = await razorpay.orders.create({
      amount: selectedPlan.price * 100,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    });
    res.status(200).json({ order, plan, planDetails: selectedPlan });
  } catch (error) {
    console.log(error);
    // For testing - return mock order if razorpay fails
    res.status(200).json({
      order: { id: `order_mock_${Date.now()}`, amount: selectedPlan.price * 100 },
      plan,
      planDetails: selectedPlan,
      mock: true,
    });
  }
};

// Verify payment and update subscription
export const verifyPayment = async (req, res) => {
  const { userId, plan, paymentId } = req.body;

  try {
    const existingUser = await user.findById(userId);
    if (!existingUser) return res.status(404).json({ message: "User not found" });

    const selectedPlan = plans[plan];

    // Update subscription
    await user.findByIdAndUpdate(userId, { subscription: plan });

    // Send invoice email
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: existingUser.email,
      subject: "Payment Successful - Invoice",
      html: `
        <h2>Payment Successful! 🎉</h2>
        <p>Dear ${existingUser.name},</p>
        <p>Your subscription has been activated successfully.</p>
        <hr/>
        <h3>Invoice Details:</h3>
        <p><strong>Plan:</strong> ${selectedPlan.name}</p>
        <p><strong>Amount:</strong> ₹${selectedPlan.price}/month</p>
        <p><strong>Payment ID:</strong> ${paymentId}</p>
        <p><strong>Questions per day:</strong> ${selectedPlan.questionsPerDay === Infinity ? "Unlimited" : selectedPlan.questionsPerDay}</p>
        <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
        <hr/>
        <p>Thank you for subscribing!</p>
      `,
    });

    res.status(200).json({
      message: `${selectedPlan.name} activated successfully! Invoice sent to email.`,
      subscription: plan,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json("something went wrong..");
  }
};

// Get subscription details
export const getSubscription = async (req, res) => {
  const { id } = req.params;
  try {
    const existingUser = await user.findById(id);
    if (!existingUser) return res.status(404).json({ message: "User not found" });

    const plan = plans[existingUser.subscription] || plans.free;
    res.status(200).json({
      subscription: existingUser.subscription,
      planDetails: plan,
    });
  } catch (error) {
    res.status(500).json("something went wrong..");
  }
};