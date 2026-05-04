import { IoIosCreate } from "react-icons/io";
import { useNavigate } from "react-router-dom";
import { InsurerForm } from "../../datas/dataInsurers";
import { dataProductForm } from "../../datas/dataProducts";
import Insurer from "../../entities/Insurer";
import {
  Action,
  baseLife,
  CACHE_KEYS,
  ENDPOINTS,
} from "../../services/constants";
import { useInsurerStore, useProductStore } from "../../storeEntity";
import EntityGrid, { ActionButton } from "../Commons/EntityGrid";
import usePreservedQueryReset from "../../hooks/usePreservedQueryReset";

const Insurers = () => {
  usePreservedQueryReset();

  const navigate = useNavigate();
  const { setEntityForm } = useProductStore();

  const actionButtons: ActionButton<Insurer>[] = [
    {
      label: "Créer un produit",
      color: "blue.600",
      icon: <IoIosCreate size={"32px"} />,
      onClick: (insurer) => {
        setEntityForm({ ...dataProductForm, insurerId: insurer.id });
        navigate("/products/create", { state: { action: Action.CreateFrom } });
      },
    },
  ];
  return (
    <EntityGrid<Insurer, InsurerForm>
      path={baseLife}
      endpoint={ENDPOINTS.INSURERS}
      cacheKey={CACHE_KEYS.INSURERS}
      entityLabel="assureur"
      store={useInsurerStore}
      actionButtons={actionButtons}
    />
  );
};

export default Insurers;
