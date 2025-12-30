import { create } from "zustand";
import { EntityType } from "../../src/life/components/Commons/entityConfig";

import {
  ContractForm,
  dataContract,
  dataContractForm,
} from "./datas/dataContracts";
import { dataPerson, dataPersonForm, PersonForm } from "./datas/dataPersons";
import {
  dataProduct,
  dataProductForm,
  ProductForm,
} from "./datas/dataProducts";
import { dataBrand, dataBrandForm, BrandForm } from "./datas/dataBrands";
import { dataRole, dataRoleForm, RoleForm } from "./datas/dataRoles";
import Contract from "./entities/Contract";
import Person from "./entities/Person";
import Product from "./entities/Product";
import Brand from "./entities/Brand";
import Role from "./entities/Role";
import Operation from "./entities/Operation";
import {
  dataOperation,
  dataOperationForm,
  OperationForm,
} from "./datas/dataOperations";
import {
  dataInsurer,
  dataInsurerForm,
  InsurerForm,
} from "./datas/dataInsurers";
import Insurer from "./entities/Insurer";
import {
  PermissionForm,
  dataPermission,
  dataPermissionForm,
} from "./datas/dataPermissions";
import Permission from "./entities/Permission";
import BeneficiaryClause from "./entities/BeneficiaryClause";
import {
  BeneficiaryClauseForm,
  dataBeneficiaryClause,
  dataBeneficiaryClauseForm,
} from "./datas/dataBeneficiaryClauses";
import FieldDescription from "./entities/FieldDescription";
import {
  dataFieldDescription,
  dataFieldDescriptionForm,
  FieldDescriptionForm,
} from "./datas/dataFieldDescriptions";
import FinancialSupport from "./entities/FinancialSupport";
import {
  dataFinancialSupport,
  dataFinancialSupportForm,
  FinancialSupportForm,
} from "./datas/dataFinancialSupports";

export interface EntityStore<T, U> {
  entityId: number;
  setEntityId: (id: number) => void;
  entity: T;
  entityForm: U;
  initialForm: U;
  setEntity: (entity: Partial<T>) => void;
  setEntityForm: (form: Partial<U> | ((prev: U) => U)) => void;
  resetEntityForm: () => void;
}

function createEntityStore<T, U>(initialEntity: T, initialEntityForm: U) {
  return create<EntityStore<T, U>>((set) => ({
    entityId: 0,
    setEntityId: (id: number) => set(() => ({ entityId: id })),
    entity: initialEntity,
    entityForm: initialEntityForm,
    initialForm: initialEntityForm,

    setEntity: (entity: Partial<T>) => {
      set((store) => ({
        entity: {
          ...store.entity,
          ...entity,
        },
      }));
    },

    setEntityForm: (formOrUpdater: Partial<U> | ((prev: U) => U)) => {
      set((store) => {
        const nextForm =
          typeof formOrUpdater === "function"
            ? formOrUpdater(store.entityForm)
            : { ...store.entityForm, ...formOrUpdater };

        return { entityForm: nextForm };
      });
    },

    resetEntityForm: () => {
      set((store) => ({ entityForm: store.initialForm }));
    },
  }));
}

export const useContractStore = createEntityStore<Contract, ContractForm>(
  dataContract,
  dataContractForm
);
export const usePersonStore = createEntityStore<Person, PersonForm>(
  dataPerson,
  dataPersonForm
);
export const useProductStore = createEntityStore<Product, ProductForm>(
  dataProduct,
  dataProductForm
);
export const useBrandStore = createEntityStore<Brand, BrandForm>(
  dataBrand,
  dataBrandForm
);
export const useRoleStore = createEntityStore<Role, RoleForm>(
  dataRole,
  dataRoleForm
);
export const usePermissionStore = createEntityStore<Permission, PermissionForm>(
  dataPermission,
  dataPermissionForm
);
export const useOperationStore = createEntityStore<Operation, OperationForm>(
  dataOperation,
  dataOperationForm
);
export const useInsurerStore = createEntityStore<Insurer, InsurerForm>(
  dataInsurer,
  dataInsurerForm
);
export const useBeneficiaryClauseStore = createEntityStore<
  BeneficiaryClause,
  BeneficiaryClauseForm
>(dataBeneficiaryClause, dataBeneficiaryClauseForm);

export const useFieldDescriptionStore = createEntityStore<
  FieldDescription,
  FieldDescriptionForm
>(dataFieldDescription, dataFieldDescriptionForm);

export const useFinancialSupportStore = createEntityStore<
  FinancialSupport,
  FinancialSupportForm
>(dataFinancialSupport, dataFinancialSupportForm);

export const useStore = (entityType: EntityType) => {
  switch (entityType) {
    case "brands":
      return useBrandStore();
    case "products":
      return useProductStore();
    // case "contracts":
    //   return useContractStore();
    // case "persons":
    //   return usePersonStore();
    default:
      throw new Error(`Unknown store for entity type: ${entityType}`);
  }
};
