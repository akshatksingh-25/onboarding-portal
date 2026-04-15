import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db, auth } from "../firebase/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";

export default function TaskDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [task, setTask] = useState(null);
  const [completed, setCompleted] = useState(false);

  const fetchTask = async () => {
    const docSnap = await getDoc(doc(db, "tasks", id));
    if (docSnap.exists()) setTask(docSnap.data());
  };

  const checkCompletion = async () => {
    const user = auth.currentUser;
    const docSnap = await getDoc(
      doc(db, "progress", `${user.email}_${id}`)
    );
    if (docSnap.exists()) setCompleted(true);
  };

  const markComplete = async () => {
    const user = auth.currentUser;
    await setDoc(doc(db, "progress", `${user.email}_${id}`), {
      completed: true,
    });
    setCompleted(true);
  };

  useEffect(() => {
    fetchTask();
    checkCompletion();
  }, []);

  if (!task) return <div>Loading...</div>;

  return (
    <div className="p-6 text-white bg-gray-900 min-h-screen">
      <button onClick={() => navigate("/dashboard")} className="mb-4">
        ⬅ Back
      </button>

      <h1 className="text-2xl">{task.title}</h1>

      {/* CHECKLIST */}
      <div className="mt-4">
        <label>
          <input
            type="checkbox"
            checked={completed}
            onChange={markComplete}
          />{" "}
          {completed ? "Completed" : "Not Completed"}
        </label>
      </div>

      <iframe src={task.video} className="w-full h-64 mt-4" />

      <div className="mt-4">{task.content}</div>
    </div>
  );
}