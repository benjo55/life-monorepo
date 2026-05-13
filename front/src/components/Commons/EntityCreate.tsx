import { useState } from "react";
import { useNavigate } from "react-router";
import { ZodError, ZodSchema } from "zod";
import { notifyAction } from "../../functions/functions";
import useEntityCreate from "../../hooks/useEntityCreate";
import { Action, baseLife } from "../../services/constants";
import EditableEntity from "./EditableEntity";
import { FormProps } from "./interfaces";
import { toast } from "react-toastify";

type EntityCreatePageProps<Entity, EntityForm> = {
  fields: FormProps;
  entityName: string; // Exemple: "Contract", "Product"
  endpoint: string; // Exemple: ENDPOINTS.CONTRACTS
  cacheKey: string[]; // Exemple: CACHE_KEYS.CONTRACTS
  dataForm: EntityForm; // Données initiales du formulaire
  store: {
    setEntityId: (id: number) => void;
    entityForm: EntityForm;
    setEntityForm: (form: EntityForm) => void;
    resetEntityForm: () => void;
  };
  formatEntity: (form: EntityForm) => Entity; // Fonction pour créer l'entité
  schema: ZodSchema<EntityForm>; // Schéma générique pour valider le formulaire
  redirectPath: string; // Chemin après création (exemple : "/contracts")
  notifyMessage: (entity: Entity) => string; // Message de notification
  action: Action;
  onSuccess?: (entity: Entity) => void; // 🔥 Ajout de la prop onSuccess
  onError?: (error: unknown) => void; // 🔥 Ajout de la prop onError
  isSubmitDisabled?: boolean; // 🔥 Ajout de la prop isSubmitDisabled
};

const EntityCreate = <Entity, EntityForm extends Record<string, unknown>>({
  fields,
  endpoint,
  cacheKey,
  entityName,
  dataForm,
  store,
  formatEntity,
  schema,
  redirectPath,
  notifyMessage,
  action,
  onSuccess,
  onError,
  isSubmitDisabled,
}: EntityCreatePageProps<Entity, EntityForm>) => {
  const { setEntityId, entityForm, setEntityForm } = store;

  const navigate = useNavigate();
  const [validationErrors, setValidationErrors] = useState<string[] | null>(
    null,
  );

  const handleError = (error: unknown) => {
    console.error("🛑 error =", error);

    let message = "Erreur inconnue.";

    if (typeof error === "object" && error !== null) {
      const maybeAxios = error as {
        response?: { data?: unknown };
        message?: string;
      };

      if (maybeAxios.response?.data) {
        const data = maybeAxios.response.data;

        if (typeof data === "string") {
          message = data;
        } else if (typeof data === "object") {
          const dataObj = data as { message?: string; error?: string };
          message = dataObj.message || dataObj.error || JSON.stringify(data);
        }
      } else if (maybeAxios.message) {
        message = maybeAxios.message;
      }
    } else if (typeof error === "string") {
      message = error;
    }

    console.log("🧪 Message final dans le toast :", message);

    toast.error(`❌ ${message}`, {
      autoClose: 6000,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
    });
  };

  const entityCreate = useEntityCreate<Entity>(
    baseLife,
    endpoint,
    cacheKey,
    (entity) => {
      console.log("✅ Entité créée avec succès :", entity);
      notifyAction(notifyMessage(entity));
      setEntityForm(dataForm);
      if (onSuccess) onSuccess(entity); // ✅ Appelle onSuccess après création
      navigate(redirectPath);
    },
    onSuccess, // 🔥 Passe onSuccess à `useEntityCreate`
    onError ?? handleError, // 🔥 Passe onError à `useEntityCreate`
  );

  const handleCreateFormSubmit = (form: EntityForm) => {
    try {
      schema.parse(form); // Validation avec le schéma
      const createdEntity = formatEntity(form);
      console.log("EntityCreate - createdEntity:", createdEntity);

      entityCreate.mutate(createdEntity);

      setEntityId(0);
      setValidationErrors(null); // Réinitialise les erreurs si valide
    } catch (error) {
      if (error instanceof ZodError) {
        // Formatage des erreurs Zod en un message convivial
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

  const handleCancel = () => {
    setEntityForm(dataForm);
    console.log("🧩 handleCancel navigate to redirectPath :", redirectPath);
    navigate(redirectPath.startsWith("/") ? redirectPath : `/${redirectPath}`);
  };

  return (
    <>
      <EditableEntity
        action={action}
        entityForm={entityForm}
        setEntityForm={setEntityForm}
        fields={fields}
        onCancel={handleCancel} // Utilise la gestion avec confirmation
        onSubmit={handleCreateFormSubmit}
        heading={`Création ${entityName}`}
        validationErrors={validationErrors}
        isSubmitDisabled={isSubmitDisabled}
      />
    </>
  );
};

export default EntityCreate;

// const handleError = (error: any) => {
//   console.error("🛑 error.response =", error?.response);
//   console.error("🛑 error.response.data =", error?.response?.data);
//   console.error("🛑 error.message =", error?.message);

//   let message = "Erreur inconnue.";

//   // Cas 409 : ISIN déjà existant
//   if (error?.response?.status === 409) {
//     message = error.response?.data || "Un support avec cet ISIN existe déjà.";
//     toast.error(`❌ ISIN déjà existant : ${message}`, {
//       autoClose: 6000,
//       closeOnClick: true,
//       pauseOnHover: true,
//       draggable: true,
//     });
//     return; // on sort ici, inutile d'afficher le toast générique
//   }
//   if (error?.response?.data) {
//     const data = error.response.data;

//     if (typeof data === "string") {
//       message = data;
//     } else if (typeof data === "object" && typeof data.message === "string") {
//       message = data.message;
//     } else {
//       message = JSON.stringify(data);
//     }
//   } else if (error?.message) {
//     message = error.message;
//   }

//   console.log("🧪 Message final dans le toast :", message);

//   toast.error(`❌ ${message}`, {
//     autoClose: 6000,
//     closeOnClick: true,
//     pauseOnHover: true,
//     draggable: true,
//   });
// };
