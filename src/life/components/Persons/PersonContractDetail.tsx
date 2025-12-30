import { Spinner } from "@chakra-ui/react";
import { useNavigate, useParams } from "react-router-dom";
import GenericForm from "../Commons/Basic/GenericForm";
import Contract from "../../entities/Contract";
import useEntity from "../../hooks/useEntity";
import { Action, CACHE_KEY_SINGLE, ENDPOINTS } from "../../services/constants";
import { generateContractFieldsRead } from "../Contracts/ContractFieldsUtils";
import Person from "../../entities/Person";
import Product from "../../entities/Product";

const PersonContractDetailPage = () => {
  const { idContract } = useParams<{ idContract: string }>();
  const navigate = useNavigate();

  const {
    data: contract,
    error: errorContract,
    isLoading: isLoadingContract,
  } = useEntity<Contract>({
    endpoint: ENDPOINTS.CONTRACTS,
    queryKey: CACHE_KEY_SINGLE.CONTRACT,
    id: idContract ?? 0, // fallback à 0 si undefined
    enabled: !!idContract, // empêche l’appel si non défini
  });

  const { data: person } = useEntity<Person>({
    endpoint: ENDPOINTS.PERSONS,
    queryKey: CACHE_KEY_SINGLE.PERSON,
    id: contract?.personId ?? 0,
    enabled: !!contract?.personId,
  });

  const { data: product } = useEntity<Product>({
    endpoint: ENDPOINTS.PRODUCTS,
    queryKey: CACHE_KEY_SINGLE.PRODUCT,
    id: contract?.productId ?? 0,
    enabled: !!contract?.productId,
  });

  if (isLoadingContract) return <Spinner />;
  if (!contract || errorContract) return null;

  const fields = generateContractFieldsRead(
    contract,
    navigate,
    person,
    product
  );

  return (
    <GenericForm
      action={Action.View}
      fields={fields}
      heading={String(contract.contractNumber)}
      handleCancel={() => {}}
      handleChangeRadio={() => {}}
      handleChangeCheck={() => {}}
    />
  );
};

export default PersonContractDetailPage;
