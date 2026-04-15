import { useEffect, useState } from "react";
import { db, auth } from "../firebase/firebase";
import { collection, getDocs, doc, getDoc } from "firebase/firestore";

export default function Progress() {
  const [tasks, setTasks] = useState([]);
  const [completed, setCompleted] = useState(0);

  useEffect(() => {
    const fetch = async () => {
      const snap = await getDocs(collection(db, "tasks"));
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setTasks(data);

      let count = 0;
      for (let t of data) {
        const docSnap = await getDoc(
          doc(db, "progress", `${auth.currentUser.email}_${t.id}`)
        );
        if (docSnap.exists()) count++;
      }
      setCompleted(count);
    };
    fetch();
  }, []);

  return (
    <div className="p-6 text-white bg-gray-900 min-h-screen">
      <h1>{completed}/{tasks.length} Tasks Completed</h1>

      {tasks.map((t) => (
        <div key={t.id} className="mt-2">
          {t.title}
        </div>
      ))}
    </div>
  );
}