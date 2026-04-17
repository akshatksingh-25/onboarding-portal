import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db, auth } from "../firebase/firebase";
import { doc, getDoc, setDoc, deleteDoc } from "firebase/firestore";
import { CheckCircle, Circle, ArrowLeft } from "lucide-react";

export default function TaskDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [task, setTask] = useState(null);
  const [completed, setCompleted] = useState(false);

  const fetchTask = async () => {
    const snap = await getDoc(doc(db, "tasks", id));
    if (snap.exists()) {
      setTask(snap.data());
    }
  };

  const checkCompletion = async () => {
    const user = auth.currentUser;
    if (!user) return;

    const snap = await getDoc(
      doc(db, "progress", `${user.email}_${id}`)
    );

    setCompleted(snap.exists());
  };

  const toggleComplete = async () => {
    const user = auth.currentUser;
    if (!user) return;

    const ref = doc(db, "progress", `${user.email}_${id}`);
    const snap = await getDoc(ref);

    if (snap.exists()) {
      await deleteDoc(ref);
      setCompleted(false);
    } else {
      await setDoc(ref, { completed: true });
      setCompleted(true);
    }
  };

  useEffect(() => {
    fetchTask();
    checkCompletion();
  }, []);

  if (!task) {
    return (
      <div className="text-white flex justify-center items-center h-[60vh]">
        Loading...
      </div>
    );
  }

  return (
    <div className="text-white max-w-5xl mx-auto">
      
      {/* TOP BAR */}
      <div className="flex justify-between items-center mb-6">
        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center gap-2 text-gray-400 hover:text-white"
        >
          <ArrowLeft size={18} />
          Back
        </button>

        <button
          onClick={toggleComplete}
          className="flex items-center gap-2"
        >
          {completed ? (
            <>
              <CheckCircle className="text-green-500" />
              Completed
            </>
          ) : (
            <>
              <Circle className="text-gray-400" />
              Mark Complete
            </>
          )}
        </button>
      </div>

      {/* TITLE */}
      <h1 className="text-3xl font-semibold mb-2">{task.title}</h1>

      {/* DESCRIPTION */}
      <p className="text-gray-400 mb-6">{task.description}</p>

      {/* VIDEO */}
      {task.video && task.video.includes("youtube") && (
        <iframe
          src={task.video}
          title="Task Video"
          className="w-full h-72 rounded-xl mb-8 border border-gray-700"
          allowFullScreen
        />
      )}

      {/* ✅ MAIN CONTENT (FIXED) */}
      {task.content && (
        <div className="bg-[#111827] border border-gray-700 rounded-xl p-6 mb-6">
          <h2 className="text-xl font-medium mb-4">Content</h2>

          <div className="text-gray-300 whitespace-pre-line leading-7">
            {task.content}
          </div>
        </div>
      )}

      {/* OPTIONAL: IF YOU ADD LATER */}
      {task.summary && (
        <div className="bg-[#111827] border border-gray-700 rounded-xl p-6">
          <h2 className="text-xl font-medium mb-3">Summary</h2>
          <p className="text-gray-300 whitespace-pre-line">
            {task.summary}
          </p>
        </div>
      )}
    </div>
  );
}