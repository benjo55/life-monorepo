import { createContext, useContext, useState, useEffect, useRef } from "react";
import {
  AlertDialog,
  AlertDialogOverlay,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogBody,
  AlertDialogFooter,
  Button,
  HStack,
  Text,
  Icon,
} from "@chakra-ui/react";
import { WarningTwoIcon } from "@chakra-ui/icons";
import { motion, AnimatePresence } from "framer-motion";

interface UnsavedChangesContextType {
  hasUnsavedChanges: boolean;
  setHasUnsavedChanges: (value: boolean) => void;
  confirmNavigation: (targetLabel?: string) => Promise<boolean>;
}

const UnsavedChangesContext = createContext<
  UnsavedChangesContextType | undefined
>(undefined);

export const UnsavedChangesProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [resolver, setResolver] = useState<(value: boolean) => void>();
  const [targetLabel, setTargetLabel] = useState<string | undefined>(undefined);

  const cancelRef = useRef<HTMLButtonElement>(null);

  // Protection fermeture onglet / refresh
  useEffect(() => {
    const beforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        (e as BeforeUnloadEvent & { returnValue: string }).returnValue = "";
      }
    };
    window.addEventListener("beforeunload", beforeUnload);
    return () => window.removeEventListener("beforeunload", beforeUnload);
  }, [hasUnsavedChanges]);

  const confirmNavigation = (label?: string) => {
    return new Promise<boolean>((resolve) => {
      if (!hasUnsavedChanges) {
        resolve(true);
        return;
      }
      setTargetLabel(label);
      setResolver(() => resolve);
      setDialogOpen(true);
    });
  };

  const handleCancel = () => {
    if (resolver) resolver(false);
    setDialogOpen(false);
  };

  const handleConfirm = () => {
    if (resolver) resolver(true);
    setDialogOpen(false);
  };

  return (
    <UnsavedChangesContext.Provider
      value={{ hasUnsavedChanges, setHasUnsavedChanges, confirmNavigation }}
    >
      {children}

      <AlertDialog
        isOpen={dialogOpen}
        leastDestructiveRef={cancelRef}
        onClose={handleCancel}
        isCentered
      >
        <AlertDialogOverlay>
          <AnimatePresence>
            {dialogOpen && (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <AlertDialogContent>
                  <AlertDialogHeader fontSize="lg" fontWeight="bold">
                    <HStack spacing={2}>
                      <Icon
                        as={WarningTwoIcon}
                        color="orange.400"
                        boxSize={6}
                      />
                      <Text>Modifications non enregistrées</Text>
                    </HStack>
                  </AlertDialogHeader>

                  <AlertDialogBody>
                    Vous avez des modifications non enregistrées
                    {targetLabel && (
                      <>
                        {" "}
                        sur <strong>{targetLabel}</strong>
                      </>
                    )}
                    .<br />
                    Voulez-vous vraiment quitter cette page ?
                  </AlertDialogBody>

                  <AlertDialogFooter>
                    <Button ref={cancelRef} onClick={handleCancel}>
                      Annuler
                    </Button>
                    <Button colorScheme="red" onClick={handleConfirm} ml={3}>
                      Quitter
                    </Button>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </motion.div>
            )}
          </AnimatePresence>
        </AlertDialogOverlay>
      </AlertDialog>
    </UnsavedChangesContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useUnsavedChanges = () => {
  const ctx = useContext(UnsavedChangesContext);
  if (!ctx)
    throw new Error(
      "useUnsavedChanges must be used inside UnsavedChangesProvider",
    );
  return ctx;
};
