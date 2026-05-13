import Person from "../../entities/Person";
import schemaPerson from "../../schemas/schemaPerson";
import {
  Action,
  CACHE_KEY_SINGLE,
  CACHE_KEYS,
  ENDPOINTS,
} from "../../services/constants";
import { useContractStore, usePersonStore } from "../../storeEntity";
import EntityAttributesWrapper from "../Commons/EntityAttributesWrapper";
import {
  generatePersonFieldsEdit,
  generatePersonFieldsRead,
} from "./PersonFieldsUtils";

import { useEffect, useMemo } from "react";
import { useNavigate } from "react-router";
import { dataContractForm } from "../../datas/dataContracts";
import { PersonForm } from "../../datas/dataPersons";
import useEntity from "../../hooks/useEntity";
import { dateFrench } from "../../common/functions/functions";
import { getCityLabelFromGeoJSON } from "../../functions/functions";

const PersonAttributes = () => {
  const { setEntityForm: setContractForm } = useContractStore();
  const {
    entity: person,
    setEntity,
    entityForm,
    setEntityForm,
  } = usePersonStore();
  const navigate = useNavigate();

  const { data } = useEntity<Person>({
    endpoint: ENDPOINTS.PERSONS,
    queryKey: CACHE_KEY_SINGLE.PERSON,
    id: person.id,
    enabled: true, // 🔁 toujours refetch
  });

  const customActions = [
    {
      label: "Créer un Contrat",
      action: () => {
        setContractForm({ ...dataContractForm, personId: person.id });
        navigate("/contracts/create", {
          state: {
            action: Action.CreateFrom,
            source: "person",
            personId: person.id,
            personLabel: `${person.firstName} ${
              person.lastName
            } - naissance le ${dateFrench(
              person.birthDate,
            )} à ${getCityLabelFromGeoJSON(person.birthCity)}`,
            person: {
              ...person,
              id: person.id,
            },
          },
        });
      },
    },
  ];

  useEffect(() => {
    if (data) {
      setEntity(data);
      setEntityForm({ ...data });
    }
  }, [data, setEntity, setEntityForm]);

  const formatEntity = (form: PersonForm): Person => ({
    ...form,
    id: person.id,
    contracts: [],
    updatedDate: new Date(),
    locked:
      typeof form.locked === "boolean" ? form.locked : (person.locked ?? false),
  });

  const fieldsEdit = useMemo(() => {
    return generatePersonFieldsEdit(entityForm, false, Action.Update, () => {});
  }, [entityForm]);

  return (
    <EntityAttributesWrapper<Person, PersonForm>
      cacheKey={CACHE_KEYS.PERSONS}
      endpoint={ENDPOINTS.PERSONS}
      store={usePersonStore}
      entityName="Person"
      schema={schemaPerson}
      generateFieldsRead={generatePersonFieldsRead}
      generateFieldsEdit={() => fieldsEdit}
      customActions={customActions}
      formatEntity={formatEntity}
    />
  );
};

export default PersonAttributes;
