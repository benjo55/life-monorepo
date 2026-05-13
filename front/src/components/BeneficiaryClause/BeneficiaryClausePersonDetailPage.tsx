import { Spinner } from "@chakra-ui/react";
import { useParams } from "react-router-dom";
import GenericForm from "../Commons/Basic/GenericForm";
import Person from "../../entities/Person";
import useEntity from "../../hooks/useEntity";
import { Action, CACHE_KEY_SINGLE, ENDPOINTS } from "../../services/constants";
import { generatePersonFieldsRead } from "../Persons/PersonFieldsUtils";

const BeneficiaryClausePersonDetailPage = () => {
  const { idPerson } = useParams() as { idPerson: string };

  const {
    data: person,
    error: errorPerson,
    isLoading: isLoadingPerson,
  } = useEntity<Person>({
    endpoint: ENDPOINTS.PERSONS,
    queryKey: CACHE_KEY_SINGLE.PERSON,
    id: idPerson,
  });

  if (isLoadingPerson) return <Spinner />;
  if (!person || errorPerson) return null;

  const personFields = generatePersonFieldsRead(person);

  return (
    <GenericForm
      action={Action.View}
      handleCancel={console.log}
      handleChangeRadio={console.log}
      handleChangeCheck={console.log}
      fields={personFields}
      heading={`${person.firstName} ${person.lastName}`}
    />
  );
};

export default BeneficiaryClausePersonDetailPage;
