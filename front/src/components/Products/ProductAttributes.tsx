import schemaProduct from "../../schemas/schemaProduct";
import { useProductStore } from "../../storeEntity";
import EntityAttributesWrapper from "../Commons/EntityAttributesWrapper";

import Insurer from "../../entities/Insurer";
import Product from "../../entities/Product";
import { Action, CACHE_KEYS, ENDPOINTS } from "../../services/constants";

import { ProductForm } from "../../datas/dataProducts";
import useEntity from "../../hooks/useEntity";
import { useEffect } from "react";
import {
  generateProductFieldsEdit,
  generateProductFieldsRead,
} from "./ProductFieldsUtils";

const ProductAttributes = () => {
  const store = useProductStore();
  const product = store.entity;
  const { setEntity, setEntityForm } = store;

  const { data: productFromApi } = useEntity<Product>({
    endpoint: ENDPOINTS.PRODUCTS,
    queryKey: "CACHE_KEY_SINGLE.PRODUCT",
    id: product?.id ?? 0,
    enabled: !!product?.id,
  });

  useEffect(() => {
    if (!productFromApi) return;
    setEntity(productFromApi);
    setEntityForm(productFromApi as unknown as ProductForm);
  }, [productFromApi, setEntity, setEntityForm]);

  const { data: insurer } = useEntity<Insurer>({
    endpoint: ENDPOINTS.INSURERS,
    queryKey: "CACHE_KEY_SINGLE.INSURER",
    id: product?.insurerId ?? 0,
    enabled: !!product?.insurerId,
  });

  return (
    <EntityAttributesWrapper<Product, ProductForm>
      cacheKey={CACHE_KEYS.PRODUCTS}
      endpoint={ENDPOINTS.PRODUCTS}
      store={useProductStore}
      entityName="Product"
      schema={schemaProduct}
      generateFieldsRead={(entity) =>
        generateProductFieldsRead(entity, insurer)
      }
      generateFieldsEdit={(form) =>
        generateProductFieldsEdit(form, Action.Update, insurer)
      }
    />
  );
};

export default ProductAttributes;
