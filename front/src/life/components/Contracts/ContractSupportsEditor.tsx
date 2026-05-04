// // ContractSupportsEditor.tsx
// import { AddIcon, DeleteIcon } from "@chakra-ui/icons";
// import {
//   Box,
//   Button,
//   HStack,
//   IconButton,
//   Input,
//   Text,
//   useToast,
//   VStack,
// } from "@chakra-ui/react";
// import { SetStateAction, useState } from "react";
// import { ContractFinancialSupport } from "../../entities/ContractFinancialSupport";
// import { baseLife, ENDPOINTS } from "../../services/constants";

// import FinancialSupport from "../../entities/FinancialSupport";
// import Typeahead from "../Commons/Basic/Typeahead";

// interface Props {
//   supports: ContractFinancialSupport[];
//   setSupports: (s: ContractFinancialSupport[]) => void;
//   handleRemove: (index: number) => void;
//   selectedLabel: string;
//   setSelectedLabel: (s: string) => void;
//   balanceDisclosure: {
//     isOpen: boolean;
//     onOpen: () => void;
//     onClose: () => void;
//     cancelRef: React.RefObject<HTMLButtonElement>;
//   };
// }

// const ContractSupportsEditor = ({
//   supports,
//   setSupports,
//   handleRemove,
//   selectedLabel,
//   setSelectedLabel,
//   balanceDisclosure,
// }: Props) => {
//   const toast = useToast();
//   const [newSupport, setNewSupport] = useState<FinancialSupport | null>(null);
//   const [percentage, setPercentage] = useState<number>(0);

//   const handleAdd = () => {
//     if (!newSupport) return;
//     const exists = supports.some((s) => s.supportId === newSupport.id);
//     if (exists) {
//       toast({
//         title: "Support déjà ajouté.",
//         status: "warning",
//         duration: 2000,
//         isClosable: true,
//       });
//       return;
//     }

//     const updated = [
//       ...supports,
//       {
//         contractId: 0, // Remplacez par la vraie valeur si disponible
//         supportId: newSupport.id,
//         supportId: newSupport.id,
//         allocationPercentage: percentage,
//         support: newSupport,
//         createdDate: new Date(),
//         updatedDate: new Date(),
//       } as ContractFinancialSupport,
//     ];
//     setSupports(updated);
//     setNewSupport(null);
//     setPercentage(0);
//     setSelectedLabel("");
//   };

//   const handleBalance = () => {
//     if (supports.length === 0) return;
//     const percent = Math.floor(100 / supports.length);
//     const remainder = 100 % supports.length;
//     const balanced = supports.map((s, i) => ({
//       ...s,
//       allocationPercentage: i === 0 ? percent + remainder : percent,
//     }));
//     setSupports(balanced);
//     toast({
//       title: "Répartition équilibrée.",
//       status: "success",
//       duration: 2000,
//       isClosable: true,
//     });
//   };

//   return (
//     <VStack align="start" spacing={4} w="100%">
//       <HStack w="100%">
//         <Box flex={1}>
//           <Typeahead<FinancialSupport>
//             apiEndpoint={`${baseLife.baseURL}${ENDPOINTS.FINANCIAL_SUPPORTS}`}
//             onSelectTypeahead={(setState: SetStateAction<FinancialSupport | null>) => {
//               setNewSupport(setState);}
//           />
//         </Box>
//         <Input
//           type="number"
//           placeholder="%"
//           value={percentage}
//           onChange={(e) => setPercentage(Number(e.target.value))}
//           maxW="80px"
//         />
//         <IconButton
//           aria-label="Ajouter"
//           icon={<AddIcon />}
//           onClick={handleAdd}
//           colorScheme="green"
//         />
//         <Button onClick={handleBalance} size="sm" colorScheme="purple">
//           ⚖️ Équilibrer
//         </Button>
//       </HStack>

//       {supports.map((s, index) => (
//         <HStack key={index} w="100%" justify="space-between">
//           <Text>
//             {s.support?.label || `Support ${s.supportId}`} –{" "}
//             {s.allocationPercentage}%
//           </Text>
//           <IconButton
//             aria-label="Supprimer"
//             icon={<DeleteIcon />}
//             onClick={() => handleRemove(index)}
//             size="sm"
//             colorScheme="red"
//           />
//         </HStack>
//       ))}
//     </VStack>
//   );
// };

// export default ContractSupportsEditor;
