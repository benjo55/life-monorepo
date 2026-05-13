import { useNavigate } from "react-router";
import EntityAttributes from "./EntityAttributes";
import { FormProps } from "./interfaces";
import { FieldValues } from "react-hook-form";
import { useEffect, useRef, useState, createContext } from "react";
import {
  HStack,
  useDisclosure,
  AlertDialog,
  AlertDialogOverlay,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogBody,
  AlertDialogFooter,
  Button,
  useToast,
} from "@chakra-ui/react";
import useEntityPatch from "../../hooks/useEntityPatch";
import LockToggle from "./Basic/LockToggle";
import { baseLife } from "../../services/constants";
import { extractErrorMessage } from "../../functions/functions";
import { EntityStore } from "../../storeEntity";
import { UseBoundStore, StoreApi } from "zustand";
import { ZodTypeAny } from "zod";

// eslint-disable-next-line react-refresh/only-export-components
export const LockDialogContext = createContext<{
  openLockDialog: (entity: { id: number; locked: boolean }) => void;
} | null>(null);

interface EntityAttributesWrapperProps<T, TForm extends FieldValues> {
  cacheKey: string[];
  endpoint: string;
  store: UseBoundStore<StoreApi<EntityStore<T, TForm>>>;
  entityName: string;
  schema: ZodTypeAny;
  generateFieldsRead?: (
    entity: T,
    relatedEntities?: unknown,
  ) => FormProps["fields"];
  generateFieldsEdit?: (
    entityForm: TForm,
    relatedEntities?: unknown,
  ) => FormProps["fields"];
  useRelatedEntitiesFn?: (entity: T) => unknown;
  customActions?: { label: string; action: () => void }[];
  customLabel?: string;
  formatEntity?: (form: TForm) => unknown;
  isSubmitDisabled?: boolean;
  isUpdateDisabled?: boolean;
  isDeleteDisabled?: boolean;
  onUpdateCallback?: () => void | Promise<void>;
  onCancelCallback?: () => void;
  cacheKeySingle?: string[]; // <- La clé pour la fiche individuelle
}

const EntityAttributesWrapper = <
  T extends { id: number; locked: boolean },
  TForm extends FieldValues,
>({
  cacheKey,
  endpoint,
  store,
  entityName,
  schema,
  generateFieldsRead,
  generateFieldsEdit,
  useRelatedEntitiesFn,
  customActions = [],
  customLabel,
  formatEntity,
  isSubmitDisabled = false,
  isUpdateDisabled = false,
  isDeleteDisabled = false,
  onUpdateCallback,
  onCancelCallback,
  cacheKeySingle = [], // <- valeur par défaut : tableau vide
}: EntityAttributesWrapperProps<T, TForm>) => {
  const {
    entity,
    entityForm,
    setEntity,
    setEntityId,
    setEntityForm,
    entityId,
  } = store();
  const navigate = useNavigate();
  const toast = useToast();

  // Lock / unlock UI state
  const { isOpen, onOpen, onClose } = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const [lockAction, setLockAction] = useState<"verrouiller" | "déverrouiller">(
    "verrouiller",
  );
  const [pendingLockEntity, setPendingLockEntity] = useState<T | null>(null);

  // PATCH générique (seulement si l'entité a un ID, sinon pas de PATCH possible)
  const { mutateAsync: patchLocked } = useEntityPatch<T, boolean>(
    entity?.id || 0,
    baseLife,
    endpoint,
    "locked",
    cacheKey, // <-- la liste (ex: ["persons"])
    () =>
      toast({
        title: "Statut de verrouillage mis à jour !",
        status: "success",
        duration: 2000,
        isClosable: true,
      }),
    cacheKeySingle, // <-- la fiche individuelle (ex: ["person", entity.id])
  );

  // Appelé depuis n'importe quel bouton "cadenas"
  const openLockDialog = (lockEntity: { id: number; locked: boolean }) => {
    setPendingLockEntity(lockEntity as T);
    setLockAction(lockEntity.locked ? "déverrouiller" : "verrouiller");
    onOpen();
  };

  // Handler PATCH lock/unlock
  const handleLockToggle = async () => {
    if (!pendingLockEntity) return;
    const newValue = !pendingLockEntity.locked;
    const action = newValue ? "verrouiller" : "déverrouiller";
    try {
      await patchLocked(newValue);

      // 🔄 Met à jour l'état local pour re-render
      setEntity({
        ...entity,
        locked: newValue,
      });
      setEntityForm({
        ...entityForm,
        locked: newValue,
      });

      // 🔒 Optionnel : forcer retour en lecture seule si verrouillé
      if (entityId === entity.id && newValue === true) {
        setEntityId(0);
      }

      toast({
        title: `${entityName} ${
          action === "verrouiller" ? "verrouillé" : "déverrouillé"
        } !`,
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      // ✅ utilise extractErrorMessage
      toast({
        title: "Erreur",
        description: extractErrorMessage(error),
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    }
  };

  // Entités liées éventuelles
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const relatedEntities = useRelatedEntitiesFn
    ? useRelatedEntitiesFn(entity)
    : null;

  const fieldsRead: FormProps = {
    fields: generateFieldsRead
      ? generateFieldsRead(entity, relatedEntities)
      : [],
  };
  const fieldsEdit: FormProps = {
    fields: generateFieldsEdit
      ? generateFieldsEdit(entityForm, relatedEntities)
      : [],
    defaultOpenGroup: "🧪 Identification",
  };

  const handleUpdate = async (updatedEntity: T) => {
    setEntityId(updatedEntity.id);
    setEntity(updatedEntity);
    setEntityForm({ ...(updatedEntity as unknown as Partial<TForm>) });

    if (onUpdateCallback) {
      await onUpdateCallback();
    }
  };

  const formatUpdatedEntity = (id: number, entityForm: TForm): T =>
    ({
      id,
      ...entityForm,
      updatedDate: new Date(),
    }) as unknown as T;

  const notifyMessage = () => `🦄 Modification OK (entité ${entityName})`;

  const entityFields =
    customLabel ||
    Object.entries(entity)
      .filter(([key]) => key !== "id")
      .slice(0, 2)
      .map(([, value]) => String(value))
      .join(" ");

  useEffect(() => {
    console.log("EntityAttributesWrapper received form:", entityForm);
  }, [entityForm]);

  return (
    <LockDialogContext.Provider value={{ openLockDialog }}>
      {/* LockToggle factorisé ici pour affichage en haut */}
      {entity.id > 0 && (
        <HStack spacing={3} mb={4}>
          <LockToggle
            locked={entity.locked}
            onToggle={async () => openLockDialog(entity)}
            entityLabel={entityName}
          />
        </HStack>
      )}

      {/* Modale confirmation */}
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
                  await handleLockToggle();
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

      <EntityAttributes<T, TForm>
        cacheKey={cacheKey}
        endpoint={endpoint}
        store={store}
        fieldsEdit={fieldsEdit}
        fieldsRead={fieldsRead}
        formatEntity={formatEntity}
        heading={entityFields || entityName}
        onCancel={() => {
          if (onCancelCallback) onCancelCallback();
          setEntityId(0);
          navigate(`/${entityName.toLowerCase()}s/${entity.id}`);
        }}
        onDeleteCallback={() => console.log("Delete")}
        onUpdateCallback={handleUpdate}
        formatNotification={notifyMessage}
        formatUpdatedEntity={formatUpdatedEntity}
        customActions={customActions}
        schema={schema}
        customLabel={customLabel}
        isSubmitDisabled={isSubmitDisabled}
        isUpdateDisabled={isUpdateDisabled || entity?.locked === true}
        isDeleteDisabled={isDeleteDisabled}
        entityName={entityName}
      />
    </LockDialogContext.Provider>
  );
};

export default EntityAttributesWrapper;
