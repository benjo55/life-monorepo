import { createBrowserRouter } from "react-router-dom";
import ErrorPage from "../../src/pages/ErrorPage";
import Table from "../boost/components/UCs/Table";
import AppBoost from "../boost/pages/AppBoost";
import IbanValidator from "../life/components/Commons/Basic/IbanValidation";
import AppAddress from "../common/sandbox/AppAddress";
import AppF3 from "../common/sandbox/AppF3";
import AppMap from "../common/sandbox/AppMap";
import BrandCreate from "../life/components/Brands/BrandCreate";
import BrandDetail from "../life/components/Brands/BrandDetail";
import Brands from "../life/components/Brands/Brands";
import ContractCreate from "../life/components/Contracts/ContractCreate";
import ContractDetail from "../life/components/Contracts/ContractDetail";
import Contracts from "../life/components/Contracts/Contracts";
import PersonContractDetailPage from "../life/components/Persons/PersonContractDetail";
import PersonCreate from "../life/components/Persons/PersonCreate";
import PersonDetail from "../life/components/Persons/PersonDetail";
import Persons from "../life/components/Persons/Persons";
import ProductCreate from "../life/components/Products/ProductCreate";
import ProductDetail from "../life/components/Products/ProductDetail";
import Products from "../life/components/Products/Products";
import SalesNetworksPage from "../life/pages/SalesNetworksPage";
import SettingsPage from "../life/pages/SettingsPage";
import HomePage from "../pages/HomePage";
import Dashboard from "../pages/Dashboard";
import Login from "../life/pages/Login";
import Register from "../life/pages/Register";
import PrivateRoute from "./PrivateRoutes";
import RoleCreate from "../life/components/Roles/RoleCreate";
import RoleDetail from "../life/components/Roles/RoleDetail";
import Roles from "../life/components/Roles/Roles";
import Insurers from "../life/components/Insurers/Insurers";
import InsurerCreate from "../life/components/Insurers/InsurerCreate";
import InsurerDetail from "../life/components/Insurers/InsurerDetail";
import PermissionCreate from "../life/components/Permissions/PermissionCreate";
import PermissionDetail from "../life/components/Permissions/PermissionDetail";
import Permissions from "../life/components/Permissions/Permissions";
import RolesPermissionsTable from "../life/components/Roles/RolesPermissionsTable";
import BeneficiaryClauses from "../life/components/BeneficiaryClause/BeneficiaryClauses";
import BeneficiaryClauseCreate from "../life/components/BeneficiaryClause/BeneficiaryClauseCreate";
import BeneficiaryClauseDetail from "../life/components/BeneficiaryClause/BeneficiaryClauseDetail";
import TanstackTable from "../life/components/Commons/TanstackTable/TanstackTable";

import BeneficiaryClausePersonDetailPage from "../life/components/BeneficiaryClause/BeneficiaryClausePersonDetailPage";
import QuillEditorPreview from "../life/components/Commons/QuillEditorPreview";
import PersonBeneficiaryClausesDetail from "../life/components/Persons/PersonBeneficiaryClauseDetails";
import FieldDescriptionCreate from "../life/components/FieldDescriptions/FieldDescriptionCreate";
import FieldDescriptionDetail from "../life/components/FieldDescriptions/FieldDescriptionDetail";
import FieldDescriptions from "../life/components/FieldDescriptions/FieldDescriptions";
import FinancialSupportCreate from "../life/components/FinancialSupports/FinancialSupportCreate";
import FinancialSupportDetail from "../life/components/FinancialSupports/FinancialSupportDetail";
import FinancialSupports from "../life/components/FinancialSupports/FinancialSupports";
import Operations from "../life/components/Operations/Operations";
import OperationCreate from "../life/components/Operations/OperationCreate";
import OperationDetail from "../life/components/Operations/OperationDetail";
import ContractOperationDetail from "../life/components/Contracts/ContractOperationDetail";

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
      { path: "tanstackTable/", element: <TanstackTable /> },
      { path: "quillEditor/", element: <QuillEditorPreview /> },

      // 🔸 Operations (NOUVEAU)
      { path: "operations", element: <Operations /> },
      { path: "operations/:id", element: <OperationDetail /> },
      { path: "operations/create", element: <OperationCreate /> },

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
