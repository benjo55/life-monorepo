import { Text } from "@chakra-ui/react";
import { InsurerForm } from "../../datas/dataInsurers";
import { ProductForm } from "../../datas/dataProducts";
import Insurer from "../../entities/Insurer";
import Product from "../../entities/Product";
import {
  ContractFamily,
  CONTRACT_FAMILY_LABELS,
} from "../../entities/enums/contractFamily";
import {
  MANAGEMENT_FEE_FREQUENCIES,
  ManagementFeeFrequency,
  MANAGEMENT_FEE_FREQUENCY_LABELS,
  ManagementFeePostingMode,
  MANAGEMENT_FEE_POSTING_MODE_LABELS,
  MANAGEMENT_FEE_POSTING_MODES,
  ManagementFeeProrataMethod,
  MANAGEMENT_FEE_PRORATA_LABELS,
  MANAGEMENT_FEE_PRORATA_METHODS,
} from "../../entities/enums/managementFeePolicy";
import { Action, baseLife, ENDPOINTS } from "../../services/constants";
import { useInsurerStore, useProductStore } from "../../storeEntity";
import { handleSelectTypeahead, RenderTypeahead } from "../../utils/helpers";
import { FormProps } from "../Commons/interfaces";
import { NavigateFunction } from "react-router-dom";
import { QueryStore } from "../../storeQuery";

const contractFamilyItems = Object.entries(CONTRACT_FAMILY_LABELS).map(
  ([value, label]) => ({ value: Number(value), label }),
);

const managementFeeFrequencyItems = MANAGEMENT_FEE_FREQUENCIES.map((value) => ({
  value,
  label: MANAGEMENT_FEE_FREQUENCY_LABELS[value],
}));

const managementFeeProrataItems = MANAGEMENT_FEE_PRORATA_METHODS.map(
  (value) => ({
    value,
    label: MANAGEMENT_FEE_PRORATA_LABELS[value],
  }),
);

const managementFeePostingItems = MANAGEMENT_FEE_POSTING_MODES.map((value) => ({
  value,
  label: MANAGEMENT_FEE_POSTING_MODE_LABELS[value],
}));

const toContractFamily = (value: unknown): ContractFamily | undefined => {
  if (value === null || value === undefined || value === "") return undefined;

  if (typeof value === "number") {
    return Number.isInteger(value) ? (value as ContractFamily) : undefined;
  }

  if (typeof value === "string") {
    const numeric = Number(value);
    if (!Number.isNaN(numeric)) return numeric as ContractFamily;

    const enumValue = (ContractFamily as Record<string, unknown>)[value];
    if (typeof enumValue === "number") return enumValue as ContractFamily;
  }

  return undefined;
};

export const generateProductFieldsRead = (
  entity: Product,
  insurer?: Insurer,
  navigate?: NavigateFunction,
  setFilters?: QueryStore["setFilters"],
): FormProps["fields"] => {
  const contractFamily = toContractFamily(entity.contractFamily as unknown);

  const {
    setEntity: setInsurer,
    setEntityId: setInsureId,
    setEntityForm: setInsurerForm,
  } = useInsurerStore.getState();

  const handleContractsClick = () => {
    if (!navigate || !setFilters) return;
    setFilters({ productId: entity.id.toString() });
    navigate(
      `/contracts?productName=${encodeURIComponent(entity.productName)}`,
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
    {
      id: "contractFamily",
      label: "Famille de contrats",
      type: "text",
      value:
        entity.contractFamilyLabel ??
        (contractFamily !== undefined
          ? (CONTRACT_FAMILY_LABELS[contractFamily] ?? "—")
          : "—"),
    },
    {
      id: "defaultManagementFeeRate",
      label: "Taux annuel de frais par défaut",
      type: "text",
      value: entity.defaultManagementFeeRate ?? "—",
    },
    {
      id: "defaultManagementFeeFrequency",
      label: "Fréquence de prélèvement",
      type: "text",
      value: entity.defaultManagementFeeFrequency
        ? MANAGEMENT_FEE_FREQUENCY_LABELS[entity.defaultManagementFeeFrequency]
        : "—",
    },
    {
      id: "defaultManagementFeeProrataMethod",
      label: "Méthode de prorata",
      type: "text",
      value: entity.defaultManagementFeeProrataMethod
        ? MANAGEMENT_FEE_PRORATA_LABELS[
            entity.defaultManagementFeeProrataMethod
          ]
        : "—",
    },
    {
      id: "defaultManagementFeePostingMode",
      label: "Mode de prélèvement",
      type: "text",
      value: entity.defaultManagementFeePostingMode
        ? MANAGEMENT_FEE_POSTING_MODE_LABELS[
            entity.defaultManagementFeePostingMode
          ]
        : "—",
    },
  ];
};

export const generateProductFieldsEdit = (
  entityForm: ProductForm,
  action: Action,
  insurer?: Insurer,
): FormProps["fields"] => {
  const contractFamily = toContractFamily(entityForm.contractFamily as unknown);
  const { setEntityForm: setProductForm } = useProductStore.getState();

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
    {
      id: "contractFamily",
      label: "Famille de contrats",
      placeholder: "Choisir la famille de contrats",
      type: "radio",
      value: contractFamily !== undefined ? String(contractFamily) : "",
      items: contractFamilyItems.map((item) => ({
        value: String(item.value),
        label: item.label,
      })),
      onChangeRadio: (val: string) =>
        setProductForm({
          ...entityForm,
          contractFamily: val === "" ? undefined : Number(val),
        }),
    },
    {
      id: "defaultManagementFeeRate",
      label: "Taux annuel de frais par défaut",
      placeholder: "Ex: 0.60",
      value: entityForm.defaultManagementFeeRate ?? "",
    },
    {
      id: "defaultManagementFeeFrequency",
      label: "Fréquence de prélèvement",
      type: "radio",
      value: entityForm.defaultManagementFeeFrequency ?? "Monthly",
      items: managementFeeFrequencyItems,
      onChangeRadio: (val: string) =>
        setProductForm({
          ...entityForm,
          defaultManagementFeeFrequency: val as ManagementFeeFrequency,
        }),
    },
    {
      id: "defaultManagementFeeProrataMethod",
      label: "Méthode de prorata",
      type: "radio",
      value: entityForm.defaultManagementFeeProrataMethod ?? "Periodic",
      items: managementFeeProrataItems,
      onChangeRadio: (val: string) =>
        setProductForm({
          ...entityForm,
          defaultManagementFeeProrataMethod: val as ManagementFeeProrataMethod,
        }),
    },
    {
      id: "defaultManagementFeePostingMode",
      label: "Mode de prélèvement",
      type: "radio",
      value: entityForm.defaultManagementFeePostingMode ?? "UnitCancellation",
      items: managementFeePostingItems,
      onChangeRadio: (val: string) =>
        setProductForm({
          ...entityForm,
          defaultManagementFeePostingMode: val as ManagementFeePostingMode,
        }),
    },
    {
      id: "defaultManagementFeeEffectiveDate",
      label: "Date d'effet des frais",
      type: "datetime-local",
      value: entityForm.defaultManagementFeeEffectiveDate ?? undefined,
    },
    {
      id: "defaultManagementFeeEndDate",
      label: "Date de fin des frais",
      type: "datetime-local",
      value: entityForm.defaultManagementFeeEndDate ?? undefined,
    },
    {
      id: "defaultManagementFeeIsEnabled",
      label: "Activer les frais par défaut",
      type: "singlecheck",
      value: entityForm.defaultManagementFeeIsEnabled ?? true,
    },
  ];
};
