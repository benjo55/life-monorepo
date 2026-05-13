import EntityAttributesWrapper from "../Commons/EntityAttributesWrapper";
import { useBrandStore } from "../../storeEntity";
import schemaBrand from "../../schemas/schemaBrand";
import { CACHE_KEYS, ENDPOINTS } from "../../services/constants";
import Brand from "../../entities/Brand";
import { BrandForm } from "../../datas/dataBrands";
import {
  generateBrandFieldsEdit,
  generateBrandFieldsRead,
} from "./BrandFieldsUtils";
import { useFieldDescriptionsForEntity } from "../FieldDescriptions/useFieldDescriptionsForEntity";
import { useEffect, useMemo } from "react";

const BrandAttributes = () => {
  const { entity, entityForm } = useBrandStore();
  const descriptions = useFieldDescriptionsForEntity("Brands");
  const fieldsEdit = useMemo(
    () => generateBrandFieldsEdit(entityForm, descriptions),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [entityForm.brandCode, entityForm.brandName, descriptions],
  );
  const fieldsRead = generateBrandFieldsRead(entity, descriptions);

  useEffect(() => {
    console.log("BrandsAttributes EntityForm :", entityForm);
  }, [entityForm]);

  return (
    <EntityAttributesWrapper<Brand, BrandForm>
      cacheKey={CACHE_KEYS.BRANDS}
      endpoint={ENDPOINTS.BRANDS}
      store={useBrandStore}
      entityName="Brand"
      schema={schemaBrand}
      generateFieldsRead={() => fieldsRead}
      generateFieldsEdit={() => fieldsEdit}
    />
  );
};

export default BrandAttributes;
