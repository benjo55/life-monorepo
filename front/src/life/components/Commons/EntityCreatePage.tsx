// import { ZodSchema } from "zod";
// import { useStore } from "../../storeEntity";
// import { ENTITY_CONFIG } from "./entityConfig";
// import EntityCreate from "./EntityCreate";
// import { BaseEntity } from "./interfaces";

// type GenericCreatePageProps<EntityForm> = {
//   entityType: keyof typeof ENTITY_CONFIG;
//   dataForm: EntityForm;
// };

// const GenericCreatePage = ({
//   entityType,
//   dataForm,
// }: GenericCreatePageProps<any>) => {
//   const { cacheKey, endpoint, label, fields } = ENTITY_CONFIG[entityType];
//   const store = useStore(entityType); // Un hook générique basé sur entityType
//   const formatEntity = (form: any): BaseEntity => ({
//     id: 0,
//     ...form,
//     createdDate: new Date(),
//     updatedDate: new Date(),
//   });
//   const notifyMessage = (entity: BaseEntity) =>
//     `🦄 Création ${label} : ${entity[fields[0].id]} ${entity[fields[1].id]}`;

//   return (
//     <EntityCreate
//       fields={{ fields }}
//       entityName={label}
//       endpoint={endpoint}
//       cacheKey={cacheKey}
//       store={store}
//       dataForm={dataForm} // Add an appropriate value for dataForm
//       formatEntity={formatEntity}
//       schema={schema as ZodSchema<any>}
//       redirectPath={`/${entityType}`}
//       notifyMessage={notifyMessage}
//     />
//   );
// };

// export default GenericCreatePage;
