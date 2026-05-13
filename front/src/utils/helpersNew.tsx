import { Card, CardBody, Heading, HStack, Image, Text } from "@chakra-ui/react";
import photoPerson from "../assets/images/photoPerson.jpg";

// eslint-disable-next-line react-refresh/only-export-components
export const handleSelectTypeahead = <T extends { id: number }>(
  item: T | null,
  keyMap: { nameKey: (keyof T)[]; label: string }, // ✅ Définition des clés dynamiques
  updateKey: string, // ✅ Clé de `entityForm` à mettre à jour (ex: "contractId")
  setEntityForm: (form: Partial<Record<string, unknown>>) => void,
  setLabel?: (label: string) => void,
) => {
  if (!item) {
    console.log(`Aucun élément sélectionné`);
    if (setLabel) setLabel("");
    return;
  }

  const entityId = item.id;
  const entityLabel = keyMap.nameKey
    .map((field) => item[field])
    .filter((val) => val !== undefined && val !== null)
    .join(" ");

  // ✅ Mise à jour de l'état avec `updateKey`
  setEntityForm({
    [updateKey]: entityId, // ✅ Met à jour `contractId`, `productId`, etc.
  });

  if (setLabel) {
    setLabel(`${keyMap.label} : ${entityLabel}`);
  }
};

interface RenderTypeaheadProps<T> {
  item: T;
  label: string;
  fields: string;
}

export const RenderTypeahead = <T extends { id: number }>({
  item,
  label,
  fields,
}: RenderTypeaheadProps<T>) => (
  <Card
    id={item.id.toString()}
    direction={{ base: "column", sm: "row" }}
    overflow="hidden"
    variant="outline"
  >
    <Image objectFit="cover" maxW="50px" src={photoPerson} alt={label} />
    <CardBody>
      <HStack>
        <Heading size="sm">{label} :</Heading>
        <Text>{fields}</Text>
      </HStack>
    </CardBody>
  </Card>
);

// export const handleSelectTypeahead = <
//   T extends Product | Person | Insurer | Contract
// >(
//   item: T,
//   type: "Product" | "Person" | "Insurer" | "Contract",
//   setEntityForm: (form: Partial<any>) => void,
//   setLabel?: (label: string) => void
// ) => {
//   if (!item) {
//     console.log(`Aucun élément sélectionné pour le type ${type}`);
//     if (setLabel) setLabel("");
//     return;
//   }

//   // Définition dynamique des clés et labels
//   const idKey =
//     type === "Product"
//       ? "productId"
//       : type === "Person"
//       ? "personId"
//       : type === "Contract"
//       ? "contractId"
//       : "insurerId";

//   const label =
//     type === "Product"
//       ? "Enveloppe Produit"
//       : type === "Person"
//       ? "Personne"
//       : type === "Contract"
//       ? "Contrat"
//       : "Assureur";

//   const name =
//     type === "Product"
//       ? (item as Product).productName
//       : type === "Person"
//       ? `${(item as Person).firstName} ${(item as Person).lastName}`
//       : type === "Contract"
//       ? (item as Contract).contractLabel
//       : (item as Insurer).name;

//   // Mise à jour de l'état avec l'ID
//   setEntityForm({ [idKey]: item.id });

//   // Mise à jour du label
//   if (setLabel) {
//     setLabel(`${label} : ${name}`);
//   }

//   console.log("Label handleSelectTypeahead :", label);
//   console.log("Name handleSelectTypeahead :", name);
// };
