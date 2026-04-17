import { createContext, useContext, useState } from "react";

const ProgressContext = createContext();

export const ProgressProvider = ({ children }) => {
  const [completedMap, setCompletedMap] = useState({});
  const [totalTasks, setTotalTasks] = useState(0);

  return (
    <ProgressContext.Provider
      value={{
        completedMap,
        setCompletedMap,
        totalTasks,
        setTotalTasks,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
};

export const useProgress = () => useContext(ProgressContext);