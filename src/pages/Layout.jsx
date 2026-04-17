import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth, db } from "../firebase/firebase";
import { useEffect, useState } from "react";
import { doc, getDoc, collection, getDocs } from "firebase/firestore";
import {
  LayoutDashboard,
  Bot,
  BookOpen,
} from "lucide-react";

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();

  const [userData, setUserData] = useState(null);
  const [tasksCount, setTasksCount] = useState(0);
  const [completed, setCompleted] = useState(0);
  const [completedMap, setCompletedMap] = useState({});
  const handleLogout = async () => {
    await signOut(auth);
    navigate("/", { replace: true });
  };

  useEffect(() => {
    const handler = (e) => {
        const map = e.detail;

        const count = Object.values(map).filter(Boolean).length;

        setCompleted(count);
        setCompletedMap(map);
    };

    window.addEventListener("progressUpdated", handler);

    return () => {
        window.removeEventListener("progressUpdated", handler);
    };
    }, []);

  useEffect(() => {
    const fetchUser = async () => {
      const user = auth.currentUser;
      if (!user) return;

      const snap = await getDoc(doc(db, "users", user.email));
      if (snap.exists()) setUserData(snap.data());
    };

    const fetchTasks = async () => {
    const user = auth.currentUser;
    if (!user) return;

    const taskSnap = await getDocs(collection(db, "tasks"));
    const tasks = taskSnap.docs;

    let count = 0;
    let map = {};

    for (let t of tasks) {
        const prog = await getDoc(
        doc(db, "progress", `${user.email}_${t.id}`)
        );

        const done = prog.exists();
        map[t.id] = done;

        if (done) count++;
    }

    setTasksCount(tasks.length);
    setCompleted(count);
    setCompletedMap(map);
    };

    fetchUser();
    fetchTasks();
  }, []);

  const progress = tasksCount
    ? Math.round((completed / tasksCount) * 100)
    : 0;

  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (progress / 100) * circumference;

  const menu = [
    {
      name: "Tasks Dashboard",
      path: "/dashboard",
      icon: <LayoutDashboard size={18} />,
      disabled: false,
    },
    {
      name: "KT Sessions",
      icon: <BookOpen size={18} />,
      disabled: true,
    },
    {
      name: "Chatbot",
      icon: <Bot size={18} />,
      disabled: true,
    },
  ];

  return (
    <div className="min-h-screen bg-[#0b0f19] text-white flex flex-col">
      
      {/* NAVBAR */}
      <div className="h-16 bg-[#0f172a] flex items-center justify-between px-6 border-b border-gray-800">
        
        <div
          onClick={() => navigate("/home")}
          className="flex items-center gap-3 cursor-pointer"
        >
          <img src="src/assets/logo.png" className="w-25 h-12" />
          <h1 className="text-lg font-medium tracking-wide">
            Onboarding Portal
          </h1>
        </div>

        <button
          onClick={handleLogout}
          className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg text-sm"
        >
          Logout
        </button>
      </div>

      <div className="flex flex-1">
        
        {/* SIDEBAR */}
        <div className="w-72 bg-[#0f172a] p-5 flex flex-col justify-between border-r border-gray-800">
          
          {/* MENU */}
          <div className="space-y-2">
            {menu.map((item) => {
              const active = location.pathname === item.path;

              return (
                <button
                  key={item.name}
                  onClick={() => {
                    if (!item.disabled) {
                      navigate(item.path);
                    }
                  }}
                  disabled={item.disabled}
                  className={`w-full flex items-center gap-3 p-3 rounded-lg text-sm transition
                    ${
                      item.disabled
                        ? "text-gray-500 cursor-not-allowed bg-gray-800/40"
                        : active
                        ? "bg-purple-600 text-white"
                        : "hover:bg-gray-800 text-gray-300"
                    }
                  `}
                >
                  {item.icon}
                  {item.name}
                </button>
              );
            })}
          </div>

          {/* USER CARD */}
          <div className="mt-10 p-5 bg-[#111827] rounded-xl border border-gray-700">
            
            {userData && (
              <>
                <p className="text-base font-medium">{userData.name}</p>
                <p className="text-sm text-gray-400">{userData.email}</p>
                <p className="text-sm text-gray-400 mb-4">
                  GPID: {userData.gpid}
                </p>
              </>
            )}

            <div className="flex items-center justify-center mb-3">
              <svg width="90" height="90">
                <circle
                  cx="45"
                  cy="45"
                  r={radius}
                  stroke="#374151"
                  strokeWidth="6"
                  fill="none"
                />
                <circle
                  cx="45"
                  cy="45"
                  r={radius}
                  stroke="#a855f7"
                  strokeWidth="6"
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  style={{
                    transition: "stroke-dashoffset 0.6s ease",
                  }}
                />
                <text
                  x="50%"
                  y="50%"
                  dominantBaseline="middle"
                  textAnchor="middle"
                  fontSize="14"
                  fill="white"
                >
                  {completed}/{tasksCount}
                </text>
              </svg>
            </div>

            <p className="text-center text-sm text-gray-400">
              Tasks Completed
            </p>
          </div>
        </div>

        {/* CONTENT */}
        <div className="flex-1 p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
}