// import {
//   Modal,
//   ModalOverlay,
//   ModalContent,
//   ModalHeader,
//   ModalCloseButton,
//   ModalBody,
//   ModalFooter,
//   Button,
//   Input,
// } from "@chakra-ui/react";
// import { useState } from "react";
// import { assignBeneficiary } from "../BeneficiaryClause/BeneficiaryClauseFieldsUtils";

// const PersonCreateModal = ({ isOpen, onClose, clauseId }) => {
//   const [person, setPerson] = useState({ firstName: "", lastName: "" });

//   const handleCreate = async () => {
//     const response = await fetch(`/persons`, {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ ...person, role: "Bénéficiaire" }),
//     });
//     if (response.ok) {
//       const newPerson = await response.json();
//       await assignBeneficiary();
//       onClose();
//     }
//   };

//   return (
//     <Modal isOpen={isOpen} onClose={onClose}>
//       <ModalOverlay />
//       <ModalContent>
//         <ModalHeader>Ajouter un bénéficiaire</ModalHeader>
//         <ModalCloseButton />
//         <ModalBody>
//           <Input
//             placeholder="Prénom"
//             onChange={(e) =>
//               setPerson({ ...person, firstName: e.target.value })
//             }
//           />
//           <Input
//             placeholder="Nom"
//             onChange={(e) => setPerson({ ...person, lastName: e.target.value })}
//           />
//         </ModalBody>
//         <ModalFooter>
//           <Button colorScheme="blue" onClick={handleCreate}>
//             Ajouter
//           </Button>
//         </ModalFooter>
//       </ModalContent>
//     </Modal>
//   );
// };

// export default PersonCreateModal;
