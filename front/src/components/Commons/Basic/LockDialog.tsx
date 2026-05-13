// LockDialog.tsx
import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  Button,
} from "@chakra-ui/react";
import React, { useRef } from "react";

interface LockDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
  lockAction: "verrouiller" | "déverrouiller";
  entityName: string;
}

const LockDialog: React.FC<LockDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  lockAction,
  entityName,
}) => {
  const cancelRef = useRef<HTMLButtonElement>(null);
  return (
    <AlertDialog
      isOpen={isOpen}
      leastDestructiveRef={cancelRef}
      onClose={onClose}
    >
      <AlertDialogOverlay>
        <AlertDialogContent>
          <AlertDialogHeader fontSize="lg" fontWeight="bold">
            Confirmation
          </AlertDialogHeader>
          <AlertDialogBody>
            Voulez-vous vraiment {lockAction} ce/cette{" "}
            {entityName.toLowerCase()} ?
          </AlertDialogBody>
          <AlertDialogFooter>
            <Button ref={cancelRef} onClick={onClose}>
              Annuler
            </Button>
            <Button
              colorScheme={lockAction === "verrouiller" ? "red" : "green"}
              onClick={async () => {
                await onConfirm();
                onClose();
              }}
              ml={3}
            >
              Oui, {lockAction}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialogOverlay>
    </AlertDialog>
  );
};

export default LockDialog;
