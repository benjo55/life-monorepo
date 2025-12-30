// import { useEffect } from "react";
// import { BeneficiaryClauseForm } from "../../datas/dataBeneficiaryClauses";
// import { useBeneficiaryClauseStore } from "../../storeEntity";

// const STANDARD_DESCRIPTION =
//   "Mon conjoint, à défaut mes enfants nés ou à naître, vivants ou représentés, par parts égales, à défaut mes héritiers.";

// export const useSyncClauseStandardFields = (entityForm: BeneficiaryClauseForm) => {
//   const setBeneficiaryClauseForm = useBeneficiaryClauseStore(
//     (state) => state.setEntityForm
//   );

//   useEffect(() => {
//     const needsClauseNameSync = entityForm.clauseName !== entityForm.clauseType;
//     const needsDescriptionSync =
//       entityForm.clauseType === "Standard" &&
//       entityForm.description !== STANDARD_DESCRIPTION;

//     if (needsClauseNameSync || needsDescriptionSync) {
//       setBeneficiaryClauseForm({
//         ...entityForm,
//         clauseName: entityForm.clauseType ?? "",
//         description:
//           entityForm.clauseType === "Standard"
//             ? STANDARD_DESCRIPTION
//             : entityForm.description,
//       });
//     }
//   }, [
//     entityForm.clauseType,
//     entityForm.clauseName,
//     entityForm.description,
//     setBeneficiaryClauseForm,
//   ]);
// };
