import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { toast } from "react-toastify";

const LOCAL_STORAGE_KEY = "showDescriptions";

interface DescriptionContextType {
  showDescriptions: boolean;
  setShowDescriptions: (value: boolean) => void;
}

const DescriptionContext = createContext<DescriptionContextType | undefined>(
  undefined,
);

export const DescriptionProvider = ({ children }: { children: ReactNode }) => {
  const [showDescriptions, setShowDescriptions] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      return saved ? JSON.parse(saved) : false;
    }
    return false;
  });

  // Persistance de l'état
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(showDescriptions));
  }, [showDescriptions]);

  // 🎹 Raccourci clavier Ctrl+D ou ⌘+D
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const isMac = navigator.platform.toUpperCase().includes("MAC");
      const isShortcut =
        (isMac && e.metaKey && e.key === "d") ||
        (!isMac && e.ctrlKey && e.key === "d");

      if (isShortcut) {
        e.preventDefault();
        setShowDescriptions((prev) => {
          const newState = !prev;
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newState));
          toast.info(
            `Descriptions ${newState ? "activées" : "désactivées"} (via ${
              isMac ? "⌘+D" : "Ctrl+D"
            })`,
          );
          return newState;
        });
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <DescriptionContext.Provider
      value={{ showDescriptions, setShowDescriptions }}
    >
      {children}
    </DescriptionContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useDescriptionContext = (): DescriptionContextType => {
  const context = useContext(DescriptionContext);
  if (!context) {
    throw new Error(
      "useDescriptionContext must be used within a DescriptionProvider",
    );
  }
  return context;
};
