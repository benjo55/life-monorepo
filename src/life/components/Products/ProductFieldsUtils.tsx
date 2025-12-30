import { Text } from "@chakra-ui/react";
import { InsurerForm } from "../../datas/dataInsurers";
import { ProductForm } from "../../datas/dataProducts";
import Insurer from "../../entities/Insurer";
import Product from "../../entities/Product";
import { Action, baseLife, ENDPOINTS } from "../../services/constants";
import { useInsurerStore, useProductStore } from "../../storeEntity";
import { handleSelectTypeahead, RenderTypeahead } from "../../utils/helpers";
import { FormProps } from "../Commons/interfaces";
import { NavigateFunction } from "react-router-dom";
import { QueryStore } from "../../storeQuery";

export const generateProductFieldsRead = (
  entity: Product,
  insurer?: Insurer,
  navigate?: NavigateFunction,
  setFilters?: QueryStore["setFilters"]
): FormProps["fields"] => {
  const {
    setEntity: setInsurer,
    setEntityId: setInsureId,
    setEntityForm: setInsurerForm,
  } = useInsurerStore();

  const handleContractsClick = () => {
    if (!navigate || !setFilters) return;
    setFilters({ productId: entity.id.toString() });
    navigate(
      `/contracts?productName=${encodeURIComponent(entity.productName)}`
    );
  };

  return [
    {
      id: "productCode",
      label: "Code Produit",
      placeholder: "Code Produit",
      value: entity.productCode,
    },
    {
      id: "productName",
      label: "Nom Produit",
      placeholder: "Nom Produit",
      value: entity.productName,
    },
    {
      id: "contractCount",
      label: "Nombre de contrats",
      placeholder: "Nombre de contrats",
      value: (
        <Text
          onClick={handleContractsClick}
          color="blue.500"
          fontWeight="bold"
          cursor="pointer"
          _hover={{ textDecoration: "underline", color: "blue.600" }}
        >
          {entity.contractCount} contrat{entity.contractCount > 1 ? "s" : ""}
        </Text>
      ),
    },
    {
      id: "insurerId",
      label: "Assureur",
      placeholder: "Assureur",
      value: insurer?.name,
      link: `/insurers/${entity.insurerId}`,
      onBeforeNavigate: () => {
        setInsureId(0);
        setInsurer(insurer ?? {});
        setInsurerForm(insurer ?? ({} as InsurerForm));
      },
    },
  ];
};

export const generateProductFieldsEdit = (
  entityForm: ProductForm,
  action: Action,
  insurer?: Insurer
): FormProps["fields"] => {
  const { setEntityForm: setProductForm } = useProductStore();

  const selectedLabel =
    action !== Action.Create && insurer ? insurer.name : entityForm.insurerId;

  return [
    {
      id: "productCode",
      label: "Code Produit",
      placeholder: "Code Produit",
      value: entityForm.productCode,
    },
    {
      id: "productName",
      label: "Nom Produit",
      placeholder: "Nom Produit",
      value: entityForm.productName,
    },
    {
      id: "insurerId",
      label: "Assureur",
      type: "typeahead",
      placeholder: "Choisir l'assureur",
      disabled: action !== Action.Create,
      value: selectedLabel,
      apiEndpoint: `${baseLife.baseURL}${ENDPOINTS.INSURERS}`,
      onSelectTypeahead: (item: Insurer) =>
        handleSelectTypeahead(item, "Insurer", setProductForm),
      renderTypeahead: (item: Insurer) => (
        <RenderTypeahead
          item={item}
          label="Assureur"
          fields={`${item?.name} créé en ${item.foundedYear}`}
        />
      ),
      selectedItem: insurer?.name ?? "",
      action: action,
    },
  ];
};
