import { BrandForm } from "../../datas/dataBrands";
import Brand from "../../entities/Brand";
import usePreservedQueryReset from "../../hooks/usePreservedQueryReset";
import { baseLife, ENDPOINTS, CACHE_KEYS } from "../../services/constants";
import { useBrandStore } from "../../storeEntity";
import EntityGrid from "../Commons/EntityGrid";

const Brands = () => {
  usePreservedQueryReset();

  return (
    <EntityGrid<Brand, BrandForm>
      path={baseLife}
      endpoint={ENDPOINTS.BRANDS}
      cacheKey={CACHE_KEYS.BRANDS}
      entityLabel="marque"
      store={useBrandStore}
    />
  );
};

export default Brands;
