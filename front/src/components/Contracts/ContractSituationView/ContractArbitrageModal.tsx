import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Select,
} from "@chakra-ui/react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  compartments: { id: number; label: string }[];
  selected: number | null;
  setSelected: (id: number) => void;
  onConfirm: () => void;
}

const ContractArbitrageModal = ({
  isOpen,
  onClose,
  compartments,
  selected,
  setSelected,
  onConfirm,
}: Props) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>Choisir un compartiment</ModalHeader>

        <ModalBody>
          <Select onChange={(e) => setSelected(Number(e.target.value))}>
            {compartments.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </Select>
        </ModalBody>

        <ModalFooter>
          <Button onClick={onConfirm} isDisabled={!selected}>
            Créer opération
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default ContractArbitrageModal;
