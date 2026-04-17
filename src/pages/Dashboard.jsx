import { useEffect, useState } from "react";
import { db, auth } from "../firebase/firebase";
import {
  collection,
  getDocs,
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  addDoc,
  updateDoc,
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { Pencil, CheckCircle, Circle, X } from "lucide-react";

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");
  const [completedMap, setCompletedMap] = useState({});
  const [role, setRole] = useState("");

  // 🔥 MODAL STATE
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [video, setVideo] = useState("");
  const [content, setContent] = useState("");

  const navigate = useNavigate();

  const fetchTasks = async () => {
    const snap = await getDocs(collection(db, "tasks"));
    const data = snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    }));

    setTasks(data);
    setFiltered(data);
  };

  const fetchRole = async () => {
    const user = auth.currentUser;
    const snap = await getDoc(doc(db, "users", user.email));
    if (snap.exists()) setRole(snap.data().role);
  };

  const fetchProgress = async () => {
    const user = auth.currentUser;
    const map = {};

    for (let t of tasks) {
      const snap = await getDoc(
        doc(db, "progress", `${user.email}_${t.id}`)
      );
      map[t.id] = snap.exists();
    }

    setCompletedMap(map);
  };

  // ✅ TOGGLE
  const toggleComplete = async (taskId) => {
    const user = auth.currentUser;
    const ref = doc(db, "progress", `${user.email}_${taskId}`);
    const snap = await getDoc(ref);

    let newState;

    if (snap.exists()) {
      await deleteDoc(ref);
      newState = false;
    } else {
      await setDoc(ref, { completed: true });
      newState = true;
    }

    const updatedMap = {
      ...completedMap,
      [taskId]: newState,
    };

    setCompletedMap(updatedMap);

    window.dispatchEvent(
      new CustomEvent("progressUpdated", {
        detail: updatedMap,
      })
    );
  };

  // 🔥 ADD / UPDATE TASK
  const handleSaveTask = async () => {
    if (!title || !description) {
      alert("Fill required fields");
      return;
    }

    try {
      if (editId) {
        // UPDATE
        await updateDoc(doc(db, "tasks", editId), {
          title,
          description,
          video,
          content,
        });
      } else {
        // ADD
        await addDoc(collection(db, "tasks"), {
          title,
          description,
          video,
          content,
        });
      }

      setShowModal(false);
      resetForm();
      fetchTasks();
    } catch (err) {
      console.log(err);
    }
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setVideo("");
    setContent("");
    setEditId(null);
  };

  // 🔥 EDIT CLICK
  const handleEdit = (task) => {
    setShowModal(true);
    setEditId(task.id);
    setTitle(task.title);
    setDescription(task.description);
    setVideo(task.video || "");
    setContent(task.content || "");
  };

  useEffect(() => {
    const filteredData = tasks.filter((t) =>
      t.title.toLowerCase().includes(search.toLowerCase())
    );
    setFiltered(filteredData);
  }, [search, tasks]);

  useEffect(() => {
    fetchTasks();
    fetchRole();
  }, []);

  useEffect(() => {
    if (tasks.length) fetchProgress();
  }, [tasks]);

  return (
    <div>
      {/* TOP */}
      <div className="flex justify-between mb-6">
        <input
          placeholder="Search tasks..."
          className="w-80 p-2 bg-[#111827] border border-gray-700 rounded-lg"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <button
          onClick={() => {
            if (role !== "admin") {
              alert("Admin access required");
              return;
            }
            setShowModal(true);
          }}
          className="bg-purple-600 px-4 py-2 rounded-lg"
        >
          + Add Task
        </button>
      </div>

      {/* GRID */}
      <div className="grid grid-cols-2 gap-6">
        {filtered.map((task) => (
          <div
            key={task.id}
            className="bg-[#111827] p-5 rounded-xl border border-gray-700"
          >
            <h2 className="text-lg font-medium">{task.title}</h2>
            <p className="text-sm text-gray-400 mt-1">
              {task.description}
            </p>

            <div className="flex items-center justify-between mt-4">
              <button
                onClick={() => navigate(`/task/${task.id}`)}
                className="bg-blue-600 px-3 py-1 rounded"
              >
                Open
              </button>

              <div className="flex items-center gap-3">
                {role === "admin" && (
                  <Pencil
                    className="text-purple-400 cursor-pointer"
                    size={16}
                    onClick={() => handleEdit(task)}
                  />
                )}

                <button onClick={() => toggleComplete(task.id)}>
                  {completedMap[task.id] ? (
                    <CheckCircle className="text-green-500" />
                  ) : (
                    <Circle className="text-gray-400" />
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 🔥 MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex justify-end">
          <div className="w-96 bg-[#0f172a] p-6 h-full">
            <div className="flex justify-between mb-4">
              <h2>{editId ? "Edit Task" : "Add Task"}</h2>
              <X onClick={() => setShowModal(false)} />
            </div>

            <input
              placeholder="Title"
              className="w-full mb-2 p-2 bg-gray-800"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />

            <input
              placeholder="Description"
              className="w-full mb-2 p-2 bg-gray-800"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <input
              placeholder="Video URL"
              className="w-full mb-2 p-2 bg-gray-800"
              value={video}
              onChange={(e) => setVideo(e.target.value)}
            />

            <textarea
              placeholder="Content"
              className="w-full mb-2 p-2 bg-gray-800"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />

            <button
              onClick={handleSaveTask}
              className="bg-green-600 w-full p-2 mt-3"
            >
              {editId ? "Update Task" : "Save Task"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}