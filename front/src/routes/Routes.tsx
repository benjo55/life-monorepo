import { createBrowserRouter } from "react-router-dom";
import ErrorPage from "../../src/pages/ErrorPage";
import Table from "../boost/components/UCs/Table";
import AppBoost from "../boost/pages/AppBoost";
import IbanValidator from "../components/Commons/Basic/IbanValidation";
import AppAddress from "../common/sandbox/AppAddress";
import AppF3 from "../common/sandbox/AppF3";
import AppMap from "../common/sandbox/AppMap";
import BrandCreate from "../components/Brands/BrandCreate";
import BrandDetail from "../components/Brands/BrandDetail";
import Brands from "../components/Brands/Brands";
import TaxProfiles from "../components/TaxProfiles/TaxProfiles";
import ContractCreate from "../components/Contracts/ContractCreate";
import ContractDetail from "../components/Contracts/ContractDetail";
import Contracts from "../components/Contracts/Contracts";
import PersonContractDetailPage from "../components/Persons/PersonContractDetail";
import PersonCreate from "../components/Persons/PersonCreate";
import PersonDetail from "../components/Persons/PersonDetail";
import Persons from "../components/Persons/Persons";
import ProductCreate from "../components/Products/ProductCreate";
import ProductDetail from "../components/Products/ProductDetail";
import Products from "../components/Products/Products";
import SalesNetworksPage from "../pages/SalesNetworksPage";
import SettingsPage from "../pages/SettingsPage";
import HomePage from "../pages/HomePage";
import Dashboard from "../pages/Dashboard";
import Login from "../pages/Login";
import Register from "../pages/Register";
import PrivateRoute from "./PrivateRoutes";
import RoleCreate from "../components/Roles/RoleCreate";
import RoleDetail from "../components/Roles/RoleDetail";
import Roles from "../components/Roles/Roles";
import Insurers from "../components/Insurers/Insurers";
import InsurerCreate from "../components/Insurers/InsurerCreate";
import InsurerDetail from "../components/Insurers/InsurerDetail";
import PermissionCreate from "../components/Permissions/PermissionCreate";
import PermissionDetail from "../components/Permissions/PermissionDetail";
import Permissions from "../components/Permissions/Permissions";
import RolesPermissionsTable from "../components/Roles/RolesPermissionsTable";
import BeneficiaryClauses from "../components/BeneficiaryClause/BeneficiaryClauses";
import BeneficiaryClauseCreate from "../components/BeneficiaryClause/BeneficiaryClauseCreate";
import BeneficiaryClauseDetail from "../components/BeneficiaryClause/BeneficiaryClauseDetail";
import TanstackTable from "../components/Commons/TanstackTable/TanstackTable";

import BeneficiaryClausePersonDetailPage from "../components/BeneficiaryClause/BeneficiaryClausePersonDetailPage";
import QuillEditorPreview from "../components/Commons/QuillEditorPreview";
import PersonBeneficiaryClausesDetail from "../components/Persons/PersonBeneficiaryClauseDetails";
import FieldDescriptionCreate from "../components/FieldDescriptions/FieldDescriptionCreate";
import FieldDescriptionDetail from "../components/FieldDescriptions/FieldDescriptionDetail";
import FieldDescriptions from "../components/FieldDescriptions/FieldDescriptions";
import FinancialSupportCreate from "../components/FinancialSupports/FinancialSupportCreate";
import FinancialSupportDetail from "../components/FinancialSupports/FinancialSupportDetail";
import FinancialSupports from "../components/FinancialSupports/FinancialSupports";
import Operations from "../components/Operations/Operations";
import OperationCreate from "../components/Operations/OperationCreate";
import OperationDetail from "../components/Operations/OperationDetail";
import ContractOperationDetail from "../components/Contracts/ContractOperationDetail";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <HomePage />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <SettingsPage /> },
      { path: "persons", element: <Persons />, errorElement: <ErrorPage /> },
      {
        path: "persons/:idPerson",
        element: <PersonDetail />,
        children: [
          {
            path: ":idContract/:idProduct",
            element: <PersonContractDetailPage />,
          },
          {
            path: "beneficiaryClauses/:idClause",
            element: <PersonBeneficiaryClausesDetail />,
          },
        ],
      },
      { path: "persons/create", element: <PersonCreate /> },

      { path: "contracts", element: <Contracts /> },
      {
        path: "contracts/:id",
        element: <ContractDetail />,
        children: [
          {
            path: "operations/:idOperation", // sous-route
            element: <ContractOperationDetail />,
          },
        ],
      },
      { path: "contracts/create", element: <ContractCreate /> },

      { path: "fieldDescriptions", element: <FieldDescriptions /> },
      { path: "fieldDescriptions/:id", element: <FieldDescriptionDetail /> },
      { path: "fieldDescriptions/create", element: <FieldDescriptionCreate /> },

      { path: "products", element: <Products /> },
      { path: "products/:id", element: <ProductDetail /> },
      { path: "products/create", element: <ProductCreate /> },

      { path: "financialSupports", element: <FinancialSupports /> },
      { path: "financialSupports/:id", element: <FinancialSupportDetail /> },
      { path: "financialSupports/create", element: <FinancialSupportCreate /> },

      { path: "brands", element: <Brands /> },
      { path: "brands/:id", element: <BrandDetail /> },
      { path: "brands/create", element: <BrandCreate /> },

      { path: "roles", element: <Roles /> },
      { path: "roles/:id", element: <RoleDetail /> },
      { path: "roles/create", element: <RoleCreate /> },

      { path: "permissions", element: <Permissions /> },
      { path: "permissions/:id", element: <PermissionDetail /> },
      { path: "permissions/create", element: <PermissionCreate /> },

      { path: "insurers", element: <Insurers /> },
      { path: "insurers/:id", element: <InsurerDetail /> },
      { path: "insurers/create", element: <InsurerCreate /> },

      { path: "beneficiaryClauses", element: <BeneficiaryClauses /> },
      {
        path: "beneficiaryClauses/:id",
        element: <BeneficiaryClauseDetail />,
        children: [
          {
            path: ":idPerson",
            element: <BeneficiaryClausePersonDetailPage />,
          },
        ],
      },
      {
        path: "beneficiaryClauses/create",
        element: <BeneficiaryClauseCreate />,
      },

      { path: "salesNetworks/", element: <SalesNetworksPage /> },
      { path: "simulator/", element: <AppBoost /> },

      { path: "appform/", element: <AppF3 /> },
      { path: "appAddress/", element: <AppAddress /> },
      { path: "ibanValidation/", element: <IbanValidator /> },
      { path: "appMap/", element: <AppMap /> },
      { path: "tableUCs/", element: <Table /> },
      { path: "rolesPermissions/", element: <RolesPermissionsTable /> },
      { path: "tanstackTable/", element: <TanstackTable /> },
      { path: "quillEditor/", element: <QuillEditorPreview /> },

      // 🔸 Operations (NOUVEAU)
      { path: "operations", element: <Operations /> },
      { path: "operations/:id", element: <OperationDetail /> },
      { path: "operations/create", element: <OperationCreate /> },

      // 💶 Moteur de fiscalité
      { path: "taxProfiles", element: <TaxProfiles /> },

      // 🔹 Routes publiques
      { path: "login", element: <Login /> },
      { path: "register", element: <Register /> },

      // 🔹 Routes protégées par PrivateRoute
      {
        element: <PrivateRoute />, // 🔒 Protection des routes
        children: [{ path: "dashboard/", element: <Dashboard /> }],
      },
    ],
  },
]);
