import { Button, useToast } from "@chakra-ui/react";
import { useState } from "react";
import { FinancialSupportForm } from "../../datas/dataFinancialSupports";
import FinancialSupport from "../../entities/FinancialSupport";
import { useEntityLoader } from "../../hooks/useEntityLoader";
import schemaFinancialSupport from "../../schemas/schemaFinancialSupport";
import {
  CACHE_KEYS,
  ENDPOINTS,
  EXTENDED_ENDPOINTS,
} from "../../services/constants";
import { useFinancialSupportStore } from "../../storeEntity";
import EntityAttributesWrapper from "../Commons/EntityAttributesWrapper";
import { FormProps } from "../Commons/interfaces";
import { useFieldDescriptionsForEntity } from "../FieldDescriptions/useFieldDescriptionsForEntity";
import FinancialSupportChart from "./FinancialSupportChart";
import { useImportHook } from "./FinancialSupportCreate";
import {
  generateFinancialSupportFieldsEdit,
  generateFinancialSupportFieldsRead,
} from "./FinancialSupportFieldsUtils";
import { sanitizeIsin } from "../../functions/functions";
import useEntity from "../../hooks/useEntity";

const getErrorText = (error: unknown): string => {
  if (typeof error !== "object" || error === null) {
    return "Erreur inconnue";
  }
  const err = error as { response?: { data?: unknown }; message?: string };
  return String(err.response?.data ?? err.message ?? "Erreur inconnue");
};

const FinancialSupportAttributes = () => {
  const store = useFinancialSupportStore();
  const { entity, entityForm, setEntityForm } = store;

  useEntityLoader(
    ENDPOINTS.FINANCIALSUPPORTS,
    store as unknown as {
      entity: Partial<FinancialSupport>;
      setEntity: (entity: Partial<FinancialSupport>) => void;
      setEntityForm: (
        form:
          | Partial<FinancialSupport>
          | ((prev: Partial<FinancialSupport>) => Partial<FinancialSupport>),
      ) => void;
      setEntityId: (id: number) => void;
    },
  );

  const toast = useToast();
  const [showChart, setShowChart] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Hook, déclenché à la demande :
  const importEodHistory = useEntity<unknown>({
    endpoint: `${ENDPOINTS.FINANCIALSUPPORTS}/${
      entity.id
    }/import/eod?isin=${encodeURIComponent(
      sanitizeIsin(entityForm.isin ?? ""),
    )}`,
    queryKey: `importEodHistory-${entity.id}-${entityForm.isin}`,
    id: entity.id,
    enabled: false,
    method: "POST",
  });

  // Handler bouton :
  const handleShowHistory = async () => {
    if (!entity?.id || !entityForm?.isin) {
      toast({
        title: "ISIN manquant",
        description: "Impossible d'importer sans ISIN.",
        status: "warning",
      });
      return;
    }

    setIsLoading(true);
    try {
      const { refetch } = importEodHistory;
      const { error } = await refetch();
      setIsLoading(false);

      if (error) {
        let errMsg = getErrorText(error);
        if (errMsg.includes("Payment Required") || errMsg.includes("402")) {
          errMsg =
            "EOD : quota dépassé ou accès payant requis. Merci de vérifier votre compte EOD Historical Data.";
        }
        toast({
          title: "Erreur EOD",
          description: errMsg,
          status: "error",
        });
      } else {
        toast({
          title: "✅ Historique récupéré",
          description: `Import depuis EOD terminé.`,
          status: "success",
        });
        setShowChart(true);
      }
    } catch (err: unknown) {
      setIsLoading(false);
      let errMsg = getErrorText(err);
      if (errMsg.includes("Payment Required") || errMsg.includes("402")) {
        errMsg =
          "EOD : quota dépassé ou accès payant requis. Merci de vérifier votre compte EOD Historical Data.";
      }
      toast({
        title: "Erreur EOD",
        description: errMsg,
        status: "error",
      });
    }
  };

  // const handleShowHistory = async () => {
  //   if (!entity?.id || !entityForm?.isin) {
  //     toast({
  //       title: "ISIN manquant",
  //       description: "Impossible d'importer sans ISIN.",
  //       status: "warning",
  //     });
  //     return;
  //   }

  //   setIsLoading(true);
  //   const cleanIsin = sanitizeIsin(entityForm.isin); // ← ajoute toujours ce nettoyage ici !
  //   const res = await fetch(
  //     `/api/${ENDPOINTS.FINANCIALSUPPORTS}/${
  //       entity.id
  //     }/import/eod?isin=${encodeURIComponent(cleanIsin)}`,
  //     { method: "POST" }
  //   );
  //   setIsLoading(false);

  //   if (res.ok) {
  //     toast({
  //       title: "✅ Historique récupéré",
  //       description: `Import depuis EOD terminé.`,
  //       status: "success",
  //     });
  //     setShowChart(true);
  //   } else {
  //     const msg = await res.text();
  //     toast({
  //       title: "Erreur EOD",
  //       description: msg.includes("Payment Required")
  //         ? "EOD : quota dépassé ou accès payant requis."
  //         : msg,
  //       status: "error",
  //     });
  //   }
  // };

  // ISIN courant
  const currentIsin = entityForm.isin ?? "";

  // Hooks d'import universel (mêmes endpoints que dans Create)
  const importEod = useImportHook(
    EXTENDED_ENDPOINTS.FINANCIALSUPPORT_IMPORT_EOD,
    currentIsin,
    "importEod",
  );
  const importTwelve = useImportHook(
    EXTENDED_ENDPOINTS.FINANCIALSUPPORT_IMPORT_TWELVE,
    currentIsin,
    "importTwelve",
  );
  const importYahoo = useImportHook(
    EXTENDED_ENDPOINTS.FINANCIALSUPPORT_IMPORT_YAHOO,
    currentIsin,
    "importYahoo",
  );

  const descriptions = useFieldDescriptionsForEntity("FinancialSupports");

  // Champs d'édition avec injection des hooks d'import
  const fieldsEdit: FormProps["fields"] = generateFinancialSupportFieldsEdit(
    entityForm,
    descriptions,
    setEntityForm,
    { importEod, importTwelve, importYahoo },
  );

  const fieldsRead = generateFinancialSupportFieldsRead(entity, descriptions);

  return (
    <>
      <Button
        onClick={handleShowHistory}
        isLoading={isLoading}
        loadingText="Chargement..."
        mb={4}
      >
        Afficher l'historique des cours
      </Button>

      {showChart && <FinancialSupportChart id={entity.id} />}

      <EntityAttributesWrapper<FinancialSupport, FinancialSupportForm>
        cacheKey={CACHE_KEYS.FINANCIALSUPPORTS}
        endpoint={ENDPOINTS.FINANCIALSUPPORTS}
        store={useFinancialSupportStore}
        entityName="FinancialSupport"
        schema={schemaFinancialSupport}
        generateFieldsRead={() => fieldsRead}
        generateFieldsEdit={() => fieldsEdit}
      />
    </>
  );
};

export default FinancialSupportAttributes;
