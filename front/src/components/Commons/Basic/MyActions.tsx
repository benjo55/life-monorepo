import { Button, HStack, useDisclosure } from "@chakra-ui/react";
import { useRef } from "react";
import ConfirmationDialog from "./ConfirmationDialog"; // Assurez-vous que le chemin est correct

interface Props {
  onClickCancel: () => void;
  isSubmitDisabled?: boolean;
}

const MyActions = ({ onClickCancel, isSubmitDisabled }: Props) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement>(null);

  const confirmCancel = () => {
    onClose(); // Ferme la boîte de dialogue
    onClickCancel(); // Exécute la fonction d'annulation passée en prop
  };

  return (
    <>
      <HStack my={1}>
        <Button my={1} size={"sm"} type="submit" isDisabled={isSubmitDisabled}>
          Enregistrer
        </Button>
        <Button
          my={1}
          size={"sm"}
          colorScheme="red"
          type="button"
          onClick={onOpen} // Ouvre la boîte de dialogue
        >
          Annuler
        </Button>
      </HStack>
      <ConfirmationDialog
        isOpen={isOpen}
        onClose={onClose}
        onConfirm={confirmCancel}
        cancelRef={cancelRef}
        title="Confirmer l'annulation"
        body="Êtes-vous sûr de vouloir annuler ? Les modifications non enregistrées seront perdues."
        confirmText="Oui, annuler"
        cancelText="Non"
        confirmColorScheme="red"
      />
    </>
  );
};

export default MyActions;
