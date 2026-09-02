import { useState } from "react";
import axiosInstance from "@/lib/axiosinstance";

export default function ForgotPassword() {
  const [input, setInput] = useState("");
  const [type, setType] = useState("email");
  const [message, setMessage] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!input) return setMessage("Please enter email or phone");
    setLoading(true);
    try {
      const payload = type === "email" ? { email: input } : { phone: input };
      const res = await axiosInstance.post("/user/forgotpassword", payload);
      setMessage(res.data.message);
      setNewPassword(res.data.newPassword);
    } catch (err: any) {
      setMessage(err.response?.data?.message || "Something went wrong");
    }
    setLoading(false);
  };

  return (
    <div style={{ maxWidth: "400px", margin: "100px auto", padding: "20px" }}>
      <h2>Forgot Password</h2>
      <div style={{ marginBottom: "16px" }}>
        <label>Reset using: </label>
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="email">Email</option>
          <option value="phone">Phone</option>
        </select>
      </div>
      <input
        type="text"
        placeholder={type === "email" ? "Enter your email" : "Enter your phone"}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        style={{ width: "100%", padding: "10px", marginBottom: "16px", borderRadius: "4px", border: "1px solid #ccc" }}
      />
      <button
        onClick={handleSubmit}
        disabled={loading}
        style={{ width: "100%", padding: "10px", background: "#f48024", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "16px" }}
      >
        {loading ? "Processing..." : "Reset Password"}
      </button>

      {message && (
        <div style={{ marginTop: "20px", padding: "12px", background: message.includes("only one time") ? "#ffe8e8" : "#e8f4e8", borderRadius: "4px", color: "#000000" }}>
          <p>{message}</p>
          {newPassword && (
            <p>Your new password: <strong>{newPassword}</strong></p>
          )}
        </div>
      )}

      <p style={{ marginTop: "16px" }}>
        <a href="/auth">Back to Login</a>
      </p>
    </div>
  );
}