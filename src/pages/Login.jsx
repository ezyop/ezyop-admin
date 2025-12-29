import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import loginBg from "../assets/img/login.jpg";
import { api_url, receptionist_login } from "../constants/constant";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setLoginError("");

    const trimmedUsername = username.trim();
    const trimmedPassword = password.trim();

    if (!trimmedUsername || !trimmedPassword) {
      setLoginError("Username and password are required.");
      setLoading(false);
      return;
    }

    const payload = {
      user_name: username,
      password: password,
    };

    try {
      const response = await axios.post(
        `${api_url}${receptionist_login}`,
        payload
      );

      

      if (response?.data?.status === 1 && response?.data?.result) {
        const userData = response.data.result;
        

        login(userData);

        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
          navigate("/");
        }, 1500);
      } else {
        const errorMsg =
          response?.data?.message || "Invalid username or password.";
        setLoginError(errorMsg);
      }
    } catch (error) {
      alert("Sorry Something Went Wrong", error);
     

      let message = "Login failed. Please try again.";
      if (error?.response?.data?.message) {
        message = error.response.data.message;
      } else if (error?.message) {
        message = error.message;
      }

      setLoginError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center relative p-4"
      style={{
        backgroundImage: `url(${loginBg})`,
      }}
    >
      <div className="bg-white shadow-2xl rounded-xl w-full max-w-md p-8">
        <h2 className="text-3xl font-bold text-center text-[#9345fc] mb-6">
          Receptionist Login
        </h2>
        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="receptionist"
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#9345fc] focus:outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#9345fc] focus:outline-none"
              required
            />
          </div>
          {loginError && (
            <div className="text-red-500 text-sm text-center">{loginError}</div>
          )}
          <button
            type="submit"
            className="w-full bg-[#9345fc] text-white py-2 rounded-lg font-semibold hover:bg-[#7e3af2] transition-all cursor-pointer"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

          <AnimatePresence>
            {showSuccess && (
              <motion.div
                initial={{ y: -50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -50, opacity: 0 }}
                className="fixed top-5 right-5 bg-violet-500 text-white px-4 py-2 rounded shadow-lg z-50"
              >
                Login successful!
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </div>
    </div>
  );
}
