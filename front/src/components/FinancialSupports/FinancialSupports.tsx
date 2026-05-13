import { FinancialSupportForm } from "../../datas/dataFinancialSupports";
import FinancialSupport from "../../entities/FinancialSupport";
import usePreservedQueryReset from "../../hooks/usePreservedQueryReset";
import { baseLife, ENDPOINTS, CACHE_KEYS } from "../../services/constants";
import { useFinancialSupportStore } from "../../storeEntity";
import EntityGrid from "../Commons/EntityGrid";

const FinancialSupports = () => {
  usePreservedQueryReset();

  return (
    <EntityGrid<FinancialSupport, FinancialSupportForm>
      path={baseLife}
      endpoint={ENDPOINTS.FINANCIALSUPPORTS}
      cacheKey={CACHE_KEYS.FINANCIALSUPPORTS}
      entityLabel="support financier"
      store={useFinancialSupportStore}
    />
  );
};

export default FinancialSupports;
