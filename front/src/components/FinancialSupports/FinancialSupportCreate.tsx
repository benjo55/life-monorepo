import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import {
  FinancialSupportForm,
  dataFinancialSupportForm,
  initialDataFinancialSupport,
} from "../../datas/dataFinancialSupports";
import FinancialSupport from "../../entities/FinancialSupport";
import { sanitizeIsin } from "../../functions/functions";
import useEntity from "../../hooks/useEntity"; // adapte selon ton arbo
import schemaFinancialSupport from "../../schemas/schemaFinancialSupport";
import {
  Action,
  CACHE_KEYS,
  ENDPOINTS,
  EXTENDED_ENDPOINTS,
} from "../../services/constants";
import { useFinancialSupportStore } from "../../storeEntity";
import EntityCreate from "../Commons/EntityCreate";
import { FormProps } from "../Commons/interfaces";
import { useFieldDescriptionsForEntity } from "../FieldDescriptions/useFieldDescriptionsForEntity";
import { generateFinancialSupportFieldsEdit } from "./FinancialSupportFieldsUtils";

export interface ImportDtoResult {
  dto?: unknown; // Ou le vrai type de ton FinancialSupportDto
  symbol?: string;
  ticker?: string;
  [key: string]: unknown;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useImportHook(
  endpoint: string,
  isin: string,
  queryKey: string,
) {
  const cleanIsin = sanitizeIsin(isin);

  return useEntity<ImportDtoResult>({
    endpoint: cleanIsin
      ? `${endpoint}?isin=${encodeURIComponent(cleanIsin)}`
      : endpoint,
    queryKey,
    id: "",
    enabled: false,
  });
}

const FinancialSupportCreatePage: React.FC = () => {
  const { entityForm, setEntityForm } = useFinancialSupportStore();
  const location = useLocation();
  const action: Action = location.state?.action || Action.Create;
  const descriptions = useFieldDescriptionsForEntity("FinancialSupports");

  useEffect(() => {
    setEntityForm(initialDataFinancialSupport);
  }, [setEntityForm]);

  const importTwelve = useImportHook(
    EXTENDED_ENDPOINTS.FINANCIALSUPPORT_IMPORT_TWELVE,
    entityForm.isin ?? "",
    "importTwelve",
  );
  const importEod = useImportHook(
    EXTENDED_ENDPOINTS.FINANCIALSUPPORT_IMPORT_EOD,
    entityForm.isin ?? "",
    "importEod",
  );
  const importYahoo = useImportHook(
    EXTENDED_ENDPOINTS.FINANCIALSUPPORT_IMPORT_YAHOO,
    entityForm.isin ?? "",
    "importYahoo",
  );

  // Génération des champs (on passe les hooks d'import en props)
  const financialSupportFields: FormProps = {
    fields: generateFinancialSupportFieldsEdit(
      entityForm,
      descriptions,
      setEntityForm,
      { importTwelve, importEod, importYahoo }, // <-- injection hooks d'import
    ),
  };

  const formatEntity = (
    entityForm: FinancialSupportForm,
  ): FinancialSupport => ({
    id: 0,
    ...entityForm,
    createdDate: new Date(),
    updatedDate: new Date(),
    locked: false,
  });

  const notifyMessage = (support: FinancialSupport) =>
    `🦄 Création support : ${support.code} ${support.isin}`;

  return (
    <EntityCreate
      action={action}
      fields={financialSupportFields}
      entityName="support financier"
      endpoint={ENDPOINTS.FINANCIALSUPPORTS}
      cacheKey={CACHE_KEYS.FINANCIALSUPPORTS}
      dataForm={dataFinancialSupportForm}
      store={useFinancialSupportStore.getState()}
      formatEntity={formatEntity}
      schema={schemaFinancialSupport}
      redirectPath={"/" + ENDPOINTS.FINANCIALSUPPORTS}
      notifyMessage={notifyMessage}
    />
  );
};

export default FinancialSupportCreatePage;
