import { useState } from "react";
import { auth, db } from "../firebase/firebase";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, Loader2 } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignup, setIsSignup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleAuth = async () => {
    setError("");
    setLoading(true);

    try {
      if (isSignup) {
        const userCred = await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

        // 🔥 AUTO ROLE = USER
        await setDoc(doc(db, "roles", userCred.user.email), {
          role: "user",
        });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }

      navigate("/dashboard");
    } catch (err) {
      setError("Invalid email or password");
    }

    setLoading(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-black text-white"
    >
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-gray-800/80 backdrop-blur-md p-8 rounded-2xl w-96 shadow-2xl border border-gray-700"
      >
        <h2 className="text-2xl font-semibold mb-6 text-center">
          {isSignup ? "Create Account" : "Welcome Back"}
        </h2>

        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-400 text-sm p-2 rounded mb-4 text-center">
            {error}
          </div>
        )}

        {/* EMAIL */}
        <label className="text-sm text-gray-400 mb-1 block">Email</label>
        <div className="flex items-center bg-gray-700 rounded-lg px-3 py-3 mb-4">
          <Mail size={18} className="text-gray-400 mr-2" />
          <input
            type="email"
            placeholder="Enter your email"
            className="bg-transparent outline-none w-full text-sm"
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        {/* PASSWORD */}
        <label className="text-sm text-gray-400 mb-1 block">Password</label>
        <div className="flex items-center bg-gray-700 rounded-lg px-3 py-3 mb-4">
          <Lock size={18} className="text-gray-400 mr-2" />
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
            className="bg-transparent outline-none w-full text-sm"
            onChange={(e) => setPassword(e.target.value)}
          />

          <button onClick={() => setShowPassword(!showPassword)}>
            {showPassword ? (
              <EyeOff size={18} className="text-gray-400" />
            ) : (
              <Eye size={18} className="text-gray-400" />
            )}
          </button>
        </div>

        <button
          onClick={handleAuth}
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 transition p-3 rounded-lg font-medium flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={18} />
              Please wait...
            </>
          ) : isSignup ? (
            "Signup"
          ) : (
            "Login"
          )}
        </button>

        <p
          className="text-sm mt-5 text-center text-gray-400 cursor-pointer hover:text-blue-400"
          onClick={() => setIsSignup(!isSignup)}
        >
          {isSignup
            ? "Already have an account? Login"
            : "Don't have an account? Signup"}
        </p>
      </motion.div>
    </motion.div>
  );
}