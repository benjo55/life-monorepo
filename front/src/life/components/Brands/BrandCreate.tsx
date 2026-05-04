import { useLocation } from "react-router-dom";
import { BrandForm, dataBrandForm } from "../../datas/dataBrands";
import Brand from "../../entities/Brand";
import schemaBrand from "../../schemas/schemaBrand";
import { Action, CACHE_KEYS, ENDPOINTS } from "../../services/constants";
import { useBrandStore } from "../../storeEntity";
import EntityCreate from "../Commons/EntityCreate";
import { FormProps } from "../Commons/interfaces";
import { generateBrandFieldsEdit } from "./BrandFieldsUtils";
import { useFieldDescriptionsForEntity } from "../FieldDescriptions/useFieldDescriptionsForEntity";

interface BrandCreateProps {
  initialAction?: Action;
}
const BrandCreatePage: React.FC<BrandCreateProps> = () => {
  const store = useBrandStore();
  const location = useLocation();
  const entityForm = store.entityForm;
  const action: Action = location.state?.action || Action.Create; // ✅ Gère `action` uniquement via `useLocation()`
  const descriptions = useFieldDescriptionsForEntity("Brands");

  const brandFields: FormProps = {
    fields: generateBrandFieldsEdit(entityForm, descriptions),
  };

  const formatEntity = (entityForm: BrandForm): Brand => ({
    id: 0,
    ...entityForm,
    createdDate: new Date(),
    updatedDate: new Date(),
    locked: false,
  });

  const notifyMessage = (brand: Brand) =>
    `🦄 Création Marque : ${brand.brandCode} ${brand.brandName}`;

  return (
    <EntityCreate
      action={action}
      fields={brandFields}
      entityName="marque"
      endpoint={ENDPOINTS.BRANDS}
      cacheKey={CACHE_KEYS.BRANDS}
      dataForm={dataBrandForm}
      store={store}
      formatEntity={formatEntity}
      schema={schemaBrand}
      redirectPath={"/" + ENDPOINTS.BRANDS}
      notifyMessage={notifyMessage}
    />
  );
};

export default BrandCreatePage;
