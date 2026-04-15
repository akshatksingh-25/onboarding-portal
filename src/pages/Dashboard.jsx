// SAME IMPORTS RAKHO (unchanged)
import { useEffect, useState } from "react";
import { db, auth } from "../firebase/firebase";
import {
  collection,
  getDocs,
  doc,
  getDoc,
  addDoc,
} from "firebase/firestore";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [role, setRole] = useState("");
  const [progress, setProgress] = useState(0);
  const [showPopup, setShowPopup] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [video, setVideo] = useState("");
  const [content, setContent] = useState("");

  const navigate = useNavigate();

  const fetchTasks = async () => {
    const querySnapshot = await getDocs(collection(db, "tasks"));
    const data = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    setTasks(data);
    calculateProgress(data);
  };

  const calculateProgress = async (tasksData) => {
    const user = auth.currentUser;
    if (!user) return;

    let completedCount = 0;

    for (let task of tasksData) {
      const docSnap = await getDoc(
        doc(db, "progress", `${user.email}_${task.id}`)
      );
      if (docSnap.exists()) completedCount++;
    }

    setProgress(
      tasksData.length
        ? Math.round((completedCount / tasksData.length) * 100)
        : 0
    );
  };

  const fetchRole = async () => {
    const user = auth.currentUser;
    if (!user) return;

    const docSnap = await getDoc(doc(db, "roles", user.email));
    if (docSnap.exists()) setRole(docSnap.data().role);
  };

  const handleCreateTask = async () => {
    if (!title || !description) {
      setShowPopup(true);
      return;
    }

    await addDoc(collection(db, "tasks"), {
      title,
      description,
      video,
      content, // 🔥 NEW
    });

    setShowModal(false);
    fetchTasks();
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  useEffect(() => {
    fetchTasks();
    fetchRole();
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      {/* TOP BAR */}
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl">Planner Dashboard</h1>

        <div className="flex gap-3">
          <button
            onClick={() => navigate("/progress")}
            className="bg-purple-600 px-4 py-2 rounded"
          >
            My Progress
          </button>

          <button
            onClick={() => setShowModal(true)}
            className="bg-green-600 px-4 py-2 rounded"
          >
            + Add Task
          </button>

          <button
            onClick={handleLogout}
            className="bg-red-600 px-4 py-2 rounded"
          >
            Logout
          </button>
        </div>
      </div>

      {/* PROGRESS BAR */}
      <div className="mb-6">
        <p>Progress: {progress}%</p>
        <div className="bg-gray-700 h-3 rounded">
          <div
            className="bg-green-500 h-3 rounded"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* TASK GRID */}
      <div className="grid grid-cols-3 gap-4">
        {tasks.map((task, i) => (
          <motion.div key={task.id} className="bg-gray-800 p-4 rounded">
            <h2>
              {i + 1}. {task.title}
            </h2>
            <p className="text-sm text-gray-400">{task.description}</p>

            <button
              onClick={() => navigate(`/task/${task.id}`)}
              className="mt-3 bg-blue-600 w-full p-2 rounded"
            >
              Open Task
            </button>
          </motion.div>
        ))}
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex justify-center items-center">
          <div className="bg-gray-800 p-6 rounded w-96">
            <h2>Add Task</h2>

            <input
              placeholder="Title"
              className="w-full mb-2 p-2 bg-gray-700"
              onChange={(e) => setTitle(e.target.value)}
            />

            <input
              placeholder="Description"
              className="w-full mb-2 p-2 bg-gray-700"
              onChange={(e) => setDescription(e.target.value)}
            />

            <input
              placeholder="Video URL"
              className="w-full mb-2 p-2 bg-gray-700"
              onChange={(e) => setVideo(e.target.value)}
            />

            <textarea
              placeholder="Detailed Content"
              className="w-full mb-2 p-2 bg-gray-700"
              onChange={(e) => setContent(e.target.value)}
            />

            <button onClick={handleCreateTask} className="bg-green-600 w-full p-2">
              Create
            </button>
          </div>
        </div>
      )}
    </div>
  );
}