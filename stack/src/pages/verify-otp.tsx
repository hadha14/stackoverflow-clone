import { useState } from "react";
import axiosInstance from "@/lib/axiosinstance";
import { useRouter } from "next/router";

export default function VerifyOTP() {
  const router = useRouter();
  const { userId } = router.query;
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleVerify = async () => {
    if (!otp) return setMessage("Please enter OTP");
    setLoading(true);
    try {
        const res = await axiosInstance.post("/user/verifyotp", {
        userId,
        otp,
      });
      localStorage.setItem("user", JSON.stringify(res.data));
      router.push("/");
    } catch (err: any) {
      setMessage(err.response?.data?.message || "Invalid OTP");
    }
    setLoading(false);
  };

  return (
    <div style={{ maxWidth: "400px", margin: "100px auto", padding: "20px" }}>
      <h2>OTP Verification</h2>
      <p style={{ color: "#666", marginBottom: "16px" }}>
        OTP sent to your email. Please enter it below.
      </p>
      <input
        type="text"
        placeholder="Enter 6-digit OTP"
        value={otp}
        onChange={(e) => setOtp(e.target.value)}
        style={{ width: "100%", padding: "10px", marginBottom: "16px", borderRadius: "4px", border: "1px solid #ccc" }}
      />
      <button
        onClick={handleVerify}
        disabled={loading}
        style={{ width: "100%", padding: "10px", background: "#f48024", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "16px" }}
      >
        {loading ? "Verifying..." : "Verify OTP"}
      </button>

      {message && (
        <div style={{ marginTop: "16px", padding: "12px", background: "#ffe8e8", borderRadius: "4px" }}>
          <p>{message}</p>
        </div>
      )}

      <p style={{ marginTop: "16px" }}>
        <a href="/auth">Back to Login</a>
      </p>
    </div>
  );
}