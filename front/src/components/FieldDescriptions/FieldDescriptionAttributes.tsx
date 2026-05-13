import { useFieldDescriptionStore } from "../../storeEntity";
import CascadingFieldSelector from "./CascadingFieldSelector";
import { Box, useColorModeValue } from "@chakra-ui/react";
import schemaFieldDescription from "../../schemas/schemaFieldDescription";
import { Action, CACHE_KEYS, ENDPOINTS } from "../../services/constants";
import FieldDescription from "../../entities/FieldDescription";
import { FieldDescriptionForm } from "../../datas/dataFieldDescriptions";
import {
  generateFieldDescriptionFieldsEdit,
  generateFieldDescriptionFieldsRead,
} from "./FieldDescriptionFieldsUtils";
import EntityAttributesWrapper from "../Commons/EntityAttributesWrapper";
import { useLocation } from "react-router-dom";

const FieldDescriptionAttributes = () => {
  const store = useFieldDescriptionStore();
  const { entityForm, entity, setEntityForm } = store;
  const location = useLocation();
  const action: Action = location.state?.action ?? Action.View;

  const fieldsRead = generateFieldDescriptionFieldsRead(entity);
  const fieldsEdit = generateFieldDescriptionFieldsEdit(
    entityForm,
    setEntityForm,
    Action.Update
  );

  // Styles qui s'adaptent au mode sombre/clair
  const bgBox = useColorModeValue("white", "gray.800");
  const borderBox = useColorModeValue("gray.200", "gray.600");
  const shadowBox = useColorModeValue("md", "dark-lg");

  return (
    <Box maxW={"700px"} mx="auto" p={4}>
      <Box
        mx="auto"
        mt={10}
        p={4}
        bg={bgBox}
        borderColor={borderBox}
        borderWidth="1px"
        borderRadius="2xl"
        boxShadow={shadowBox}
      >
        <CascadingFieldSelector
          value={{
            entityName: entityForm.entityName,
            fieldName: entityForm.fieldName,
          }}
          onChange={(v) => setEntityForm({ ...entityForm, ...v })}
          isReadOnly={action === Action.View || action === Action.Update}
        />
      </Box>
      <EntityAttributesWrapper<FieldDescription, FieldDescriptionForm>
        cacheKey={CACHE_KEYS.FIELDDESCRIPTIONS}
        endpoint={ENDPOINTS.FIELDDESCRIPTIONS}
        store={useFieldDescriptionStore}
        entityName="FieldDescription"
        schema={schemaFieldDescription}
        generateFieldsRead={() => fieldsRead}
        generateFieldsEdit={() => fieldsEdit}
      />
    </Box>
  );
};

export default FieldDescriptionAttributes;
