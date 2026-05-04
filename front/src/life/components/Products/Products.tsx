import { HStack, Text } from "@chakra-ui/react";
import { IoIosCreate } from "react-icons/io";
import { useNavigate } from "react-router-dom";
import { dataContractForm } from "../../datas/dataContracts";
import { ProductForm } from "../../datas/dataProducts";
import Product from "../../entities/Product";
import usePreservedQueryReset from "../../hooks/usePreservedQueryReset";
import {
  Action,
  baseLife,
  CACHE_KEYS,
  ENDPOINTS,
} from "../../services/constants";
import { useContractStore, useProductStore } from "../../storeEntity";
import useQueryStore from "../../storeQuery";
import ItemsNumber from "../Commons/Basic/ItemsNumber";
import EntityGrid, { ActionButton } from "../Commons/EntityGrid";

const Products = () => {
  usePreservedQueryReset();
  const navigate = useNavigate();
  const { setEntityForm } = useContractStore();
  const { query, setFilters } = useQueryStore();

  const actionButtons: ActionButton<Product>[] = [
    {
      label: () => "Créer un contrat",
      color: "blue.600",
      icon: <IoIosCreate size={"32px"} />,
      onClick: (product: Product) => {
        console.log("📤 [Products] Création contrat depuis :", product);

        setEntityForm((prev) => ({
          ...dataContractForm,
          ...prev,
          productId: product.id,
        }));

        navigate("/contracts/create", {
          state: {
            action: Action.CreateFrom,
            source: "product",
            productId: product.id,
            productLabel: `${product.productCode} - ${product.productName}`,
            // Objet minimal garanti avec id
            product: {
              ...product,
              id: product.id,
            },
          },
        });
      },
    },
  ];

  const renderAdditionalInfo = (product: Product) => {
    return (
      <HStack
        cursor={"pointer"}
        onClick={() => {
          setFilters({
            ...query.filters,
            ["productId"]: product.id.toString(),
          });
          navigate(
            `/contracts?productName=${encodeURIComponent(product.productName)}`
          );
        }}
      >
        <ItemsNumber itemsNumber={product.contractCount} />
        <Text color="grey.500" fontSize="xl" fontWeight="800">
          contrat{product.contractCount > 1 ? "s" : ""}
        </Text>
      </HStack>
    );
  };
  return (
    <EntityGrid<Product, ProductForm>
      path={baseLife}
      endpoint={ENDPOINTS.PRODUCTS}
      cacheKey={CACHE_KEYS.PRODUCTS}
      entityLabel="produit"
      store={useProductStore}
      actionButtons={actionButtons}
      renderAdditionalInfo={renderAdditionalInfo}
    />
  );
};

export default Products;
