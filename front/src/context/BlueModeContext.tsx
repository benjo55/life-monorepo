import React, { createContext, useContext, useState } from "react";

type Mode = "light" | "dark" | "blue";
interface BlueModeContextProps {
  mode: Mode;
  setMode: (mode: Mode) => void;
  toggleMode: () => void;
}

const BlueModeContext = createContext<BlueModeContextProps>({
  mode: "light",
  setMode: () => {},
  toggleMode: () => {},
});

// eslint-disable-next-line react-refresh/only-export-components
export const useBlueMode = () => useContext(BlueModeContext);

export const BlueModeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [mode, setMode] = useState<Mode>("light");
  const toggleMode = () =>
    setMode((prev) =>
      prev === "light" ? "dark" : prev === "dark" ? "blue" : "light",
    );
  return (
    <BlueModeContext.Provider value={{ mode, setMode, toggleMode }}>
      {children}
    </BlueModeContext.Provider>
  );
};
