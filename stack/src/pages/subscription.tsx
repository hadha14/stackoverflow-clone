import MainLayout from "@/layout/MainLayout"
import { useAuth } from "@/lib/AuthContext";
import axiosInstance from "@/lib/axiosinstance";
import { useState, useEffect } from "react";

const plans = [
  { id: "free", name: "Free Plan", price: 0, questions: "1 question/day", color: "gray" },
  { id: "bronze", name: "Bronze Plan", price: 100, questions: "5 questions/day", color: "amber" },
  { id: "silver", name: "Silver Plan", price: 300, questions: "10 questions/day", color: "slate" },
  { id: "gold", name: "Gold Plan", price: 1000, questions: "Unlimited questions", color: "yellow" },
];

export default function SubscriptionPage() {
  const { user } = useAuth();
  const [currentPlan, setCurrentPlan] = useState("free");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchSubscription = async () => {
      try {
        const res = await axiosInstance.get(`/payment/subscription/${user?._id}`);
        setCurrentPlan(res.data.subscription);
      } catch (error) {
        console.log(error);
      }
    };
    if (user?._id) fetchSubscription();
  }, [user]);

  const handleSubscribe = async (planId: string) => {
    if (planId === "free") return setMessage("You are already on the free plan!");
    setLoading(true);
    setMessage("");
    try {
      // Create order
      const orderRes = await axiosInstance.post("/payment/createorder", { plan: planId });

      if (orderRes.data.message) {
        setMessage(orderRes.data.message);
        setLoading(false);
        return;
      }

      // For testing - directly verify without actual payment
      const verifyRes = await axiosInstance.post("/payment/verify", {
        userId: user?._id,
        plan: planId,
        paymentId: orderRes.data.order.id,
      });

      setCurrentPlan(planId);
      setMessage(verifyRes.data.message);
    } catch (err: any) {
      setMessage(err.response?.data?.message || "Something went wrong");
    }
    setLoading(false);
  };

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto p-4">
        <h1 className="text-2xl font-bold mb-2">Subscription Plans</h1>
        <p className="text-gray-500 text-sm mb-2">
          Current Plan: <strong className="text-orange-600">{currentPlan?.toUpperCase() || "FREE" }</strong>
        </p>
        <p className="text-xs text-red-500 mb-6">
          ⏰ Payments only allowed between 10:00 AM - 11:00 AM IST
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`border rounded-lg p-4 text-center ${
                currentPlan === plan.id ? "border-orange-500 bg-orange-50" : "border-gray-200"
              }`}
            >
              <h2 className="font-bold text-lg mb-1">{plan.name}</h2>
              <p className="text-2xl font-bold text-orange-600 mb-1">
                {plan.price === 0 ? "FREE" : `₹${plan.price}`}
              </p>
              {plan.price > 0 && <p className="text-xs text-gray-500 mb-2">/month</p>}
              <p className="text-sm text-gray-600 mb-4">{plan.questions}</p>

              {currentPlan === plan.id ? (
                <div className="bg-green-100 text-green-700 text-sm py-2 rounded font-medium">
                  ✅ Current Plan
                </div>
              ) : (
                <button
                  onClick={() => handleSubscribe(plan.id)}
                  disabled={loading}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white py-2 rounded text-sm font-medium"
                >
                  {loading ? "Processing..." : plan.price === 0 ? "Free" : "Subscribe"}
                </button>
              )}
            </div>
          ))}
        </div>

        {message && (
          <div className={`p-4 rounded-lg text-sm ${
            message.includes("successfully") ? "bg-green-50 text-green-700 border border-green-200" :
            message.includes("only allowed") ? "bg-red-50 text-red-700 border border-red-200" :
            "bg-yellow-50 text-yellow-700 border border-yellow-200"
          }`}>
            {message}
          </div>
        )}
      </div>
    </MainLayout>
  );
}