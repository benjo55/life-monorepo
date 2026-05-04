import { HStack, useDisclosure } from "@chakra-ui/react";
import MyButton from "./Basic/MyButton";
import { useRef } from "react";
import ConfirmationDialog from "./Basic/ConfirmationDialog";
import { useNavigate } from "react-router";
import { ENDPOINTS } from "../../services/constants";

interface PropsEntityActions<T> {
  entity: T;
  handleClickUpdate: () => void;
  handleClickDelete: () => void;
  handleClickList: () => void;
  customActions?: { label: string; action: () => void }[];
  isUpdateDisabled?: boolean; // 🆕 Nouveau prop pour désactiver Mettre à jour
}

const EntityActions = <T,>({
  entity,
  handleClickUpdate,
  handleClickDelete,
  handleClickList,
  customActions = [],
  isUpdateDisabled = false, // 🆕 Nouveau prop pour désactiver Mettre à jour
}: PropsEntityActions<T>) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();

  const confirmDelete = () => {
    handleClickDelete(); // Appelle la suppression réelle
    onClose(); // Ferme la boîte de dialogue
  };

  return (
    <HStack>
      <MyButton
        title="Mettre à jour"
        handleClick={handleClickUpdate}
        entity={entity}
        aria-label="Mettre à jour l'entité"
        isDisabled={isUpdateDisabled}
      />
      <MyButton
        title="Supprimer"
        handleClick={onOpen} // Ouvre la boîte de dialogue
        entity={entity}
        aria-label="Supprimer l'entité"
        isDisabled={isUpdateDisabled}
      />
      <MyButton
        title="Revenir à la liste"
        handleClick={handleClickList}
        entity={entity}
        aria-label="Retour à la liste"
      />
      <MyButton
        title="Revenir à la liste des contrats"
        handleClick={() => navigate("/" + ENDPOINTS.CONTRACTS)}
        entity={entity}
        aria-label="Retour à la liste"
      />
      <MyButton
        title="Revenir à la liste des personnes"
        handleClick={() => navigate("/" + ENDPOINTS.PERSONS)}
        entity={entity}
        aria-label="Retour à la liste"
      />
      {customActions.map(({ label, action }) => (
        <MyButton
          key={label}
          title={label}
          handleClick={() => action()}
          entity={entity}
          aria-label={label}
        />
      ))}
      <ConfirmationDialog
        isOpen={isOpen}
        onClose={onClose}
        onConfirm={confirmDelete}
        cancelRef={cancelRef}
        title="Confirmation de suppression"
        body="Êtes-vous sûr de vouloir supprimer cet élément ? Cette action est irréversible."
        confirmText="Supprimer"
        cancelText="Annuler"
        confirmColorScheme="red"
      />
    </HStack>
  );
};

export default EntityActions;