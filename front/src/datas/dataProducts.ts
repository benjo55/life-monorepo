import { z } from "zod";
import Product from "../entities/Product";
import schemaProduct from "../schemas/schemaProduct";
export type ProductForm = z.infer<typeof schemaProduct>;

export const dateProducts: Product[] = [];

export const dataProductForm: ProductForm = {
  productCode: "",
  productName: "",
  createdDate: new Date(),
  updatedDate: new Date(),
  insurerId: 0,
  contractFamily: undefined,
  defaultManagementFeeRate: null,
  defaultManagementFeeFrequency: "Monthly",
  defaultManagementFeeProrataMethod: "Periodic",
  defaultManagementFeePostingMode: "UnitCancellation",
  defaultManagementFeeEffectiveDate: new Date(),
  defaultManagementFeeEndDate: null,
  defaultManagementFeeIsEnabled: true,
};

export const dataProduct: Product = {
  id: 0,
  productCode: "",
  productName: "",
  contractCount: 0,
  createdDate: new Date(),
  updatedDate: new Date(),
  insurerId: 0,
  locked: false,
  contractFamily: undefined,
  defaultManagementFeeRate: null,
  defaultManagementFeeFrequency: "Monthly",
  defaultManagementFeeProrataMethod: "Periodic",
  defaultManagementFeePostingMode: "UnitCancellation",
  defaultManagementFeeEffectiveDate: new Date(),
  defaultManagementFeeEndDate: null,
  defaultManagementFeeIsEnabled: true,
};

// export const leftLabelsProduct: { [key in keyof Product]: string } = {
//   id: "Id",
//   productCode: "Code Produit",
//   productName: "Nom Produit",
//   createdDate: "Date de Création",
//   updatedDate: "Date de mise à jour",
//   contractCount: "Nombre de contrats",
// };
// export const rightLabelsProduct: { [key in keyof Product]: string } = {
//   id: "",
//   productCode: "",
//   productName: "",
//   createdDate: "",
//   updatedDate: "",
//   contractCount: " contrats",
// };
