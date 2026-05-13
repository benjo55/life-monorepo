import { useEffect, useState } from "react";
import { dataPersonForm, PersonForm } from "../../datas/dataPersons";
import Person from "../../entities/Person";
import { areAddressesEqual } from "../../functions/functions";
import schemaPerson from "../../schemas/schemaPerson";
import { Action, CACHE_KEYS, ENDPOINTS } from "../../services/constants";
import { usePersonStore } from "../../storeEntity";
import EntityCreate from "../Commons/EntityCreate";
import { FormProps } from "../Commons/interfaces";
import { generatePersonFieldsEdit } from "./PersonFieldsUtils";
import { toProperCase } from "../../common/functions/functions";

interface PersonCreateProps {
  initialAction?: Action;
}
const PersonCreate: React.FC<PersonCreateProps> = ({ initialAction }) => {
  const store = usePersonStore();
  const { entityForm, setEntityForm } = store;
  const [isSameAddress, setIsSameAddress] = useState(false);
  const [previousPostalAddress, setPreviousPostalAddress] = useState<
    string | null
  >(null);

  const action: Action = initialAction || Action.Create; // ✅ Gère `action` uniquement via `useLocation()`

  const handleCheckboxChange = (values: string[]) => {
    const checked = values.includes("Identiques");
    setIsSameAddress(checked);
    const updatedEntityForm = { ...entityForm };
    if (checked) {
      updatedEntityForm.postalAddress = entityForm.taxAddress || "";
      setPreviousPostalAddress(entityForm.postalAddress || "");
    } else {
      updatedEntityForm.postalAddress = previousPostalAddress || "";
    }
    setEntityForm(updatedEntityForm);
  };

  const personFields: FormProps = {
    fields: generatePersonFieldsEdit(
      entityForm,
      isSameAddress,
      action,
      handleCheckboxChange,
    ),
  };

  const formatEntity = (entityForm: PersonForm): Person => {
    return {
      id: 0,
      ...entityForm,
      firstName: toProperCase(entityForm.firstName),
      lastName: toProperCase(entityForm.lastName),
      createdDate: new Date(),
      updatedDate: new Date(),
      contracts: [],
      locked: entityForm.locked ?? false,
    };
  };

  const notifyMessage = (person: Person) =>
    `🦄 Création Personne : ${person.firstName} ${person.lastName}`;

  useEffect(() => {
    const areSame = areAddressesEqual(
      entityForm.postalAddress,
      entityForm.taxAddress,
    );
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsSameAddress(areSame);
  }, [entityForm.postalAddress, entityForm.taxAddress]);

  console.log("PersonCreate - entityForm:", entityForm);

  return (
    <EntityCreate
      action={action}
      fields={personFields}
      entityName="personne"
      endpoint={ENDPOINTS.PERSONS}
      cacheKey={CACHE_KEYS.PERSONS}
      dataForm={dataPersonForm}
      store={store}
      formatEntity={formatEntity}
      schema={schemaPerson}
      redirectPath={"/" + ENDPOINTS.PERSONS}
      notifyMessage={notifyMessage}
    />
  );
};

export default PersonCreate;
