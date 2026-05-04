import { useState } from "react";
import { FieldValues } from "react-hook-form";
import { z, ZodError } from "zod";
import { StoreApi, UseBoundStore } from "zustand";
import { notifyAction } from "../../functions/functions";
import useEntityUpdate from "../../hooks/useEntityUpdate";
import { Action, baseLife } from "../../services/constants";
import { EntityStore } from "../../storeEntity";
import EditableEntity from "./EditableEntity";
import ReadOnlyEntity from "./ReadOnlyEntity";
import { FormProps } from "./interfaces";

type EntityAttributesProps<T, TForm extends FieldValues> = {
  cacheKey: string[];
  endpoint: string;
  store: UseBoundStore<StoreApi<EntityStore<T, TForm>>>;
  fieldsEdit: FormProps;
  fieldsRead: FormProps;
  heading: string;
  formatNotification: (entityForm: TForm) => string;
  formatUpdatedEntity: (id: number, formData: TForm) => T;
  onCancel: () => void;
  onDeleteCallback: () => void;
  onUpdateCallback?: (entity: T) => void;
  customActions?: { label: string; action: () => void }[]; // Nouvelle prop
  schema: z.ZodSchema<TForm>; // Nouvelle prop
  customLabel?: string;
  formatEntity?: (form: TForm) => any;
  isSubmitDisabled?: boolean;
  isUpdateDisabled?: boolean; // Nouvelle prop pour désactiver Mettre à jour
  entityName: string; // Optionnel, pour personnaliser le nom de l'entité
};

const EntityAttributes = <T extends { id: number }, TForm extends FieldValues>({
  cacheKey,
  endpoint,
  fieldsEdit,
  fieldsRead,
  store,
  heading,
  formatNotification,
  formatUpdatedEntity,
  onCancel,
  onDeleteCallback,
  onUpdateCallback,
  customActions,
  schema,
  customLabel,
  formatEntity,
  isSubmitDisabled = false,
  isUpdateDisabled = false, // Nouvelle prop pour désactiver Mettre à jour
  entityName,
}: EntityAttributesProps<T, TForm>) => {
  const {
    entityId,
    setEntityId,
    entity,
    setEntity,
    entityForm,
    setEntityForm,
  } = store();

  const [validationErrors, setValidationErrors] = useState<string[] | null>(
    null,
  );
  const entityUpdate = useEntityUpdate<T>(
    entity.id,
    baseLife,
    endpoint,
    cacheKey,
    () => {
      notifyAction(formatNotification(entityForm));
      setEntityId(0);
    },
  );

  const handleEditFormSubmit = (formData: TForm) => {
    try {
      schema.parse(formData); // 🔥 Validation avec Zod

      const updatedEntity = formatEntity
        ? formatEntity(formData)
        : formatUpdatedEntity(entityId, formData);
      console.log("🔍 Données envoyées à l'API :", updatedEntity);

      entityUpdate.mutate(updatedEntity);
      setEntity(updatedEntity);
      setEntityId(0);
      setValidationErrors(null); // Efface les erreurs si la validation passe
    } catch (error) {
      if (error instanceof ZodError) {
        // 🔥 Formatage des erreurs de validation
        const formattedErrors = error.issues.map(
          (issue) => `🦄 ${issue.message} (donnée : ${issue.path})`,
        );
        setValidationErrors(formattedErrors);
      } else if (error instanceof Error) {
        setValidationErrors([
          `Une erreur inattendue est survenue : ${error.message}`,
        ]);
      }
    }
  };

  return entity.id === entityId ? (
    <EditableEntity
      action={Action.Update}
      entityForm={entityForm}
      setEntityForm={setEntityForm}
      fields={fieldsEdit}
      onCancel={onCancel}
      onSubmit={handleEditFormSubmit} // Transmission de la soumission
      heading={heading}
      validationErrors={validationErrors}
      isSubmitDisabled={isSubmitDisabled}
    />
  ) : (
    <ReadOnlyEntity
      entity={entity}
      fields={fieldsRead}
      cacheKey={cacheKey}
      path={baseLife}
      endpoint={endpoint}
      onDeleteCallback={onDeleteCallback}
      onUpdateCallback={onUpdateCallback}
      customActions={customActions}
      customLabel={customLabel}
      isUpdateDisabled={isUpdateDisabled} // Nouvelle prop pour désactiver Mettre à jour
      entityName={entityName} // Utilisation de l'entité pour le nom
    />
  );
};

export default EntityAttributes;
