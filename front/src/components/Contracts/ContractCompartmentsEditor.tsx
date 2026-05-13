import { AddIcon } from "@chakra-ui/icons";
import { Button, HStack, Text, VStack, useToast } from "@chakra-ui/react";
import React, { useEffect, useRef, useState } from "react";
import { ManagementMode } from "../../entities/enums/managementModes";
import CompartmentRow from "./CompartmentRow";

type CompartmentUI = {
  id: number;
  contractId?: number;
  label: string;
  managementMode?: ManagementMode | null;
  notes?: string | null;
  createdDate: Date;
  updatedDate?: Date | null;
  isDefault?: boolean;
};

type Props = {
  contractId: number;
  compartments: CompartmentUI[];
  setCompartments: React.Dispatch<React.SetStateAction<CompartmentUI[]>>;
};

const ContractCompartmentsEditor: React.FC<Props> = ({
  contractId,
  compartments,
  setCompartments,
}) => {
  const toast = useToast();
  const initialized = useRef(false);
  const [localCompartments, setLocalCompartments] = useState<CompartmentUI[]>(
    compartments ?? [],
  );

  // 🧩 Synchronisation bidirectionnelle avec le form parent
  useEffect(() => {
    if (compartments && compartments.length !== localCompartments.length) {
      setLocalCompartments(compartments);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [compartments]);

  // ✅ Création automatique du compartiment global une seule fois
  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;

      if (!compartments || compartments.length === 0) {
        const global: CompartmentUI = {
          id: 0,
          contractId,
          label: "Global",
          managementMode: ManagementMode.Libre,
          notes: "Compartiment principal automatique",
          createdDate: new Date(),
          updatedDate: new Date(),
          isDefault: true,
        };

        setLocalCompartments([global]);
        setCompartments([global]);

        toast({
          title: "Compartiment global créé par défaut",
          status: "info",
          duration: 1500,
          position: "top-right",
        });
      }
    }
  }, [contractId, compartments, setCompartments, toast]);

  // ➕ Ajouter un compartiment libre
  const addCompartment = () => {
    setLocalCompartments((prev) => {
      const next = [
        ...prev,
        {
          id: 0,
          contractId,
          label: `Compartiment ${prev.length}`,
          managementMode: ManagementMode.Libre,
          notes: "",
          createdDate: new Date(),
          updatedDate: new Date(),
          isDefault: false,
        },
      ];
      setCompartments(next);
      return next;
    });
  };

  // ❌ Supprimer un compartiment
  const removeCompartment = (index: number) => {
    setLocalCompartments((prev) => {
      const comp = prev[index];
      if (comp?.isDefault) return prev; // 🔒 protection Global
      const next = prev.filter((_, i) => i !== index);
      setCompartments(next);
      return next;
    });
  };

  // ✏️ Mise à jour du label
  const updateLabel = (index: number, value: string) => {
    setLocalCompartments((prev) => {
      const next = [...prev];
      if (!next[index].isDefault) next[index].label = value;
      setCompartments(next);
      return next;
    });
  };

  // ⚙️ Mise à jour du mode de gestion
  const updateMode = (index: number, value: ManagementMode) => {
    setLocalCompartments((prev) => {
      const next = [...prev];
      if (!next[index].isDefault) next[index].managementMode = value;
      setCompartments(next);
      return next;
    });
  };

  return (
    <VStack align="stretch" spacing={4}>
      <HStack justify="space-between">
        <Text fontWeight="bold">Compartiments</Text>
        <Button leftIcon={<AddIcon />} size="sm" onClick={addCompartment}>
          Ajouter un compartiment
        </Button>
      </HStack>

      {localCompartments.length === 0 && (
        <Text color="gray.400">Aucun compartiment</Text>
      )}

      {localCompartments.map((c, idx) => (
        <CompartmentRow
          key={c.id || idx}
          compartment={c}
          idx={idx}
          updateLabel={updateLabel}
          updateMode={updateMode}
          removeCompartment={removeCompartment}
        />
      ))}
    </VStack>
  );
};

export default ContractCompartmentsEditor;
