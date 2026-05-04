import { useLocation } from "react-router-dom";
import { InsurerForm, dataInsurerForm } from "../../datas/dataInsurers";
import Insurer from "../../entities/Insurer";
import schemaInsurer from "../../schemas/schemaInsurer";
import { Action, CACHE_KEYS, ENDPOINTS } from "../../services/constants";
import { useInsurerStore } from "../../storeEntity";
import EntityCreate from "../Commons/EntityCreate";
import { FormProps } from "../Commons/interfaces";
import { generateInsurerFieldsEdit } from "./InsurerFieldsUtils";

interface InsurerCreateProps {
  initialAction?: Action;
}
const InsurerCreatePage: React.FC<InsurerCreateProps> = () => {
  const store = useInsurerStore();
  const location = useLocation();
  const entityForm = store.entityForm;
  const action: Action = location.state?.action || Action.Create; // ✅ Gère `action` uniquement via `useLocation()`

  const insurerFields: FormProps = {
    fields: generateInsurerFieldsEdit(entityForm),
  };

  const formatEntity = (entityForm: InsurerForm): Insurer => ({
    id: 0,
    ...entityForm,
    createdDate: new Date(),
    updatedDate: new Date(),
    locked: false,
  });

  const notifyMessage = (insurer: Insurer) =>
    `🦄 Création Compagnie d'Assurance : ${insurer.name} `;

  return (
    <EntityCreate
      action={action}
      fields={insurerFields}
      entityName="asureur"
      endpoint={ENDPOINTS.INSURERS}
      cacheKey={CACHE_KEYS.INSURERS}
      dataForm={dataInsurerForm}
      store={store}
      formatEntity={formatEntity}
      schema={schemaInsurer}
      redirectPath={ENDPOINTS.INSURERS}
      notifyMessage={notifyMessage}
    />
  );
};

export default InsurerCreatePage;
