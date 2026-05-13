import { useLocation } from "react-router-dom";
import {
  FieldDescriptionForm,
  dataFieldDescriptionForm,
} from "../../datas/dataFieldDescriptions";
import FieldDescription from "../../entities/FieldDescription";
import schemaFieldDescription from "../../schemas/schemaFieldDescription";
import { Action, CACHE_KEYS, ENDPOINTS } from "../../services/constants";
import { useFieldDescriptionStore } from "../../storeEntity";
import EntityCreate from "../Commons/EntityCreate";
import CascadingFieldSelector from "./CascadingFieldSelector"; // <--- Ajout
import { generateFieldDescriptionFieldsEdit } from "./FieldDescriptionFieldsUtils";

import { Box } from "@chakra-ui/react"; // Optionnel, pour layout
import { useMemo } from "react";

const FieldDescriptionCreatePage: React.FC = () => {
  const store = useFieldDescriptionStore();
  const location = useLocation();
  const entityForm = store.entityForm;
  const setEntityForm = store.setEntityForm;
  const action: Action = location.state?.action || Action.Create;

  const fields = useMemo(
    () => ({
      fields: generateFieldDescriptionFieldsEdit(
        entityForm,
        setEntityForm,
        Action.Create
      ),
    }),
    [entityForm, setEntityForm]
  );

  const formatEntity = (form: FieldDescriptionForm): FieldDescription => ({
    id: 0,
    ...form,
    locked: false, // Assurez-vous que `locked` est défini par défaut
  });

  const notifyMessage = (entity: FieldDescription) =>
    `✨ Description créée pour ${entity.entityName} / ${entity.fieldName}`;

  return (
    <Box maxW="700px" mx="auto" p={4}>
      <CascadingFieldSelector
        value={{
          entityName: entityForm.entityName,
          fieldName: entityForm.fieldName,
        }}
        onChange={(v) => setEntityForm({ ...entityForm, ...v })}
      />
      <EntityCreate
        action={action}
        fields={fields}
        entityName="description de champ"
        endpoint={ENDPOINTS.FIELDDESCRIPTIONS}
        cacheKey={CACHE_KEYS.FIELDDESCRIPTIONS}
        dataForm={dataFieldDescriptionForm}
        store={store}
        formatEntity={formatEntity}
        schema={schemaFieldDescription}
        redirectPath={"/" + ENDPOINTS.FIELDDESCRIPTIONS}
        notifyMessage={notifyMessage}
      />
    </Box>
  );
};

export default FieldDescriptionCreatePage;
