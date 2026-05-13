import { useLocation } from "react-router-dom";
import { dataProductForm, ProductForm } from "../../datas/dataProducts";
import Product from "../../entities/Product";
import schemaProduct from "../../schemas/schemaProduct";
import { Action, CACHE_KEYS, ENDPOINTS } from "../../services/constants";
import { useProductStore } from "../../storeEntity";
import EntityCreate from "../Commons/EntityCreate";
import { FormProps } from "../Commons/interfaces";
import { generateProductFieldsEdit } from "./ProductFieldsUtils";

interface ProductCreateProps {
  initialAction?: Action;
}
const ProductCreate: React.FC<ProductCreateProps> = () => {
  const store = useProductStore();
  const location = useLocation();
  const entityForm = store.entityForm;
  const action: Action = location.state?.action || Action.Create; // ✅ Gère `action` uniquement via `useLocation()`

  const productFields: FormProps = {
    fields: generateProductFieldsEdit(entityForm, action),
  };

  const formatEntity = (entityForm: ProductForm): Product => ({
    id: 0,
    ...entityForm,
    contractCount: 0,
    createdDate: new Date(),
    updatedDate: new Date(),
    locked: false, // Assurez-vous que `locked` est défini ici
  });

  const notifyMessage = (product: Product) =>
    `🦄 Création Produit : ${product.productCode} ${product.productName}`;

  return (
    <EntityCreate
      action={action}
      fields={productFields}
      entityName="produit"
      endpoint={ENDPOINTS.PRODUCTS}
      cacheKey={CACHE_KEYS.PRODUCTS}
      dataForm={dataProductForm}
      store={store}
      formatEntity={formatEntity}
      schema={schemaProduct}
      redirectPath={"/" + ENDPOINTS.PRODUCTS}
      notifyMessage={notifyMessage}
    />
  );
};

export default ProductCreate;
