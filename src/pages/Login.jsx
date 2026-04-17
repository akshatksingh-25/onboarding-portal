import { useState, useEffect } from "react";
import { auth, db } from "../firebase/firebase";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  User,
  Hash,
} from "lucide-react";

export default function Login() {
  const [name, setName] = useState("");
  const [gpid, setGpid] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [isSignup, setIsSignup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const navigate = useNavigate();

  // 🔥 BLOCK LOGIN PAGE IF ALREADY LOGGED IN
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        navigate("/home", { replace: true });
      }
    });
    return () => unsubscribe();
  }, []);

  const validate = () => {
    if (!email || !password || (isSignup && (!name || !gpid))) {
      return "All fields are required";
    }

    if (isSignup && !/^\d+$/.test(gpid)) {
      return "GPID must be numbers only";
    }

    if (
      isSignup &&
      !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{6,14}$/.test(password)
    ) {
      return "Password must be 6-14 characters with uppercase, lowercase, number and special character";
    }

    return null;
  };

  const resetFields = () => {
    setName("");
    setGpid("");
    setEmail("");
    setPassword("");
  };

  const handleAuth = async () => {
  setMessage("");
  const errorMsg = validate();

  if (errorMsg) {
    setMessage(errorMsg);
    return;
  }

  setLoading(true);

  try {
    if (isSignup) {
      const userCred = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      await sendEmailVerification(userCred.user);

      await setDoc(doc(db, "users", userCred.user.email), {
        name,
        email,
        gpid,
        role: "user",
      });

      await setDoc(doc(db, "roles", userCred.user.email), {
        role: "user",
      });

      await signOut(auth);

      setMessage(
        "Verification email sent. Please verify your email before login."
      );

      resetFields();

      setTimeout(() => {
        setIsSignup(false);
        navigate("/", { replace: true });
      }, 1500);
    } else {
      let userCred;

      try {
        userCred = await signInWithEmailAndPassword(
          auth,
          email,
          password
        );
      } catch (err) {
        // 🔥 CUSTOM ERROR HANDLING
        if (err.code === "auth/user-not-found") {
          setMessage("Email not registered");
        } else if (err.code === "auth/wrong-password") {
          setMessage("Invalid password");
        } else if (err.code === "auth/invalid-credential") {
          // 🔥 Firebase newer error (covers wrong password also)
          setMessage("Invalid email or password");
        } else {
          setMessage("Something went wrong");
        }

        setLoading(false);
        return;
      }

      // 🔥 CHECK EMAIL VERIFIED
      await userCred.user.reload();

      if (!userCred.user.emailVerified) {
        await signOut(auth);
        setMessage("Please verify your email");
        setLoading(false);
        return;
      }

      resetFields();
      navigate("/home", { replace: true });
    }
  } catch (err) {
    console.log(err);
    setMessage("Something went wrong");
  }

  setLoading(false);
};

  return (
    <div className="min-h-screen flex bg-black text-white">
      {/* LEFT SIDE */}
      <div className="hidden md:flex w-1/2 bg-gradient-to-br from-purple-700 to-indigo-900 items-center justify-center p-10">
        <div>
          <h1 className="text-4xl font-bold mb-4">Onboarding Portal</h1>
          <p className="text-gray-200 text-lg">
            Manage tasks, track progress and complete your journey in a
            structured way.
          </p>
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="flex flex-1 items-center justify-center">
        <motion.div
          className="bg-gray-900/80 backdrop-blur-lg p-8 rounded-2xl w-96 border border-gray-700 shadow-2xl"
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          <h2 className="text-2xl font-semibold mb-2 text-center">
            {isSignup ? "Create Account" : "Welcome Back"}
          </h2>

          {!isSignup && (
            <p className="text-sm text-gray-400 text-center mb-4">
              Login to continue your onboarding journey
            </p>
          )}

          {message && (
            <div className="bg-red-500/10 border border-red-500 text-red-400 text-sm p-2 rounded mb-4 text-center">
              {message}
            </div>
          )}

          {/* NAME */}
          {isSignup && (
            <>
              <label className="text-sm text-gray-400">Name</label>
              <div className="flex items-center bg-gray-800 rounded-lg px-3 py-3 mb-4">
                <User size={18} className="text-gray-400 mr-2" />
                <input
                  className="bg-transparent outline-none w-full text-sm"
                  onChange={(e) => setName(e.target.value)}
                  value={name}
                />
              </div>
            </>
          )}

          {/* EMAIL */}
          <label className="text-sm text-gray-400">Email</label>
          <div className="flex items-center bg-gray-800 rounded-lg px-3 py-3 mb-4">
            <Mail size={18} className="text-gray-400 mr-2" />
            <input
              type="email"
              className="bg-transparent outline-none w-full text-sm"
              onChange={(e) => setEmail(e.target.value)}
              value={email}
            />
          </div>

          {/* GPID */}
          {isSignup && (
            <>
              <label className="text-sm text-gray-400">GPID</label>
              <div className="flex items-center bg-gray-800 rounded-lg px-3 py-3 mb-4">
                <Hash size={18} className="text-gray-400 mr-2" />
                <input
                  className="bg-transparent outline-none w-full text-sm"
                  value={gpid}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, "");
                    setGpid(value);
                  }}
                />
              </div>
            </>
          )}

          {/* PASSWORD */}
          <label className="text-sm text-gray-400">Password</label>
          <div className="flex items-center bg-gray-800 rounded-lg px-3 py-3 mb-2">
            <Lock size={18} className="text-gray-400 mr-2" />
            <input
              type={showPassword ? "text" : "password"}
              className="bg-transparent outline-none w-full text-sm"
              onChange={(e) => setPassword(e.target.value)}
              value={password}
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {isSignup && (
            <p className="text-xs text-gray-400 mb-4">
              Password must be 6-14 characters and include uppercase,
              lowercase, number and special character
            </p>
          )}

          <button
            onClick={handleAuth}
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-700 transition p-3 rounded-lg font-medium flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={18} />
                Please wait...
              </>
            ) : isSignup ? (
              "Create Account"
            ) : (
              "Login"
            )}
          </button>

          <p
            className="text-sm mt-5 text-center text-gray-400 cursor-pointer hover:text-purple-400"
            onClick={() => {
              setIsSignup(!isSignup);
              setMessage("");
              resetFields();
            }}
          >
            {isSignup
              ? "Already have an account? Login"
              : "Don't have an account? Signup"}
          </p>
        </motion.div>
      </div>
    </div>
  );
}